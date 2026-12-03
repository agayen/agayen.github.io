---
title: Why InfiniBand matters for multi-node GPU inference
date: 2026-11-15
summary: Multi-node inference moves a lot of data between GPU nodes. This post explains why InfiniBand is worth using, what RDMA changes, the first checks to run on a new fabric, and how to measure it with NCCL tests.
tags: [infiniband, networking, inference, nccl]
---

When a model is too large for one node, or when a serving setup spreads requests across several nodes, the GPUs spend part of their time waiting for data from other nodes. The network then decides how fast the whole system runs. This is why InfiniBand networking is a core part of building GPU nodes for this kind of work. I worked on it for GPU nodes at Tether.

## What changes compared with ordinary Ethernet

Ordinary TCP over Ethernet goes through the kernel, copies data between buffers, and adds latency at every step. InfiniBand supports RDMA, which lets one machine read and write another machine's memory directly, with the network card doing most of the work. For GPU workloads, the practical effects are:

- **Higher bandwidth** between nodes, so large tensors move faster.
- **Lower and steadier latency**, which matters for many small messages during a distributed step.
- **Less CPU involvement**, so the CPUs stay free for scheduling and serving.

## Containers need the fabric too

Providing a GPU to a container is not enough for multi-node work. The container also needs access to the InfiniBand devices, and the scheduler should place communicating containers on nodes that share a fabric. Without that, a job runs but falls back to a slower path, and the results look correct while the throughput is poor.

## The first checks on a new fabric

Before trusting a fabric with a serving or training job, check the following on each node:

```bash
ibstat
ibv_devinfo
```

`ibstat` shows whether each port is active and at the expected rate. `ibv_devinfo` shows the device and port attributes that the software will see. If a port is down or running at a lower rate than its peers, the problem is almost always cabling, a transceiver, or a misconfigured port, and it should be fixed before any benchmark.

## Measuring bandwidth between two nodes

The `perftest` package has simple bandwidth tests. On one node, start the server side:

```bash
ib_write_bw
```

On the other node, point the client at the first one:

```bash
ib_write_bw <server-hostname>
```

Compare the result with the link rate. A large gap points to a configuration problem, not to the application.

## NCCL tests: measuring what the application will see

NCCL is the library most GPU frameworks use for collective operations such as all-reduce and all-gather. The `nccl-tests` project from NVIDIA runs those operations on their own, across a range of message sizes. It shows how the fabric behaves before a training or serving job runs on it.

### Building the tests

```bash
git clone https://github.com/NVIDIA/nccl-tests.git
cd nccl-tests
make MPI=1 MPI_HOME=/path/to/openmpi CUDA_HOME=/path/to/cuda
```

The MPI and CUDA paths depend on how the node was installed. Point them at the directories on your system.

### Running on one node

```bash
./build/all_reduce_perf -b 8 -e 8G -f 2 -g 8
```

The flags set the start size (`-b`), the end size (`-e`), the step factor (`-f`) and the number of GPUs in this process (`-g`). The other binaries are `all_gather_perf`, `reduce_scatter_perf`, `alltoall_perf`, `broadcast_perf` and `sendrecv_perf`.

### Running across nodes

Across nodes, start one MPI rank per GPU:

```bash
mpirun -np 16 -H node01:8,node02:8 \
  -x NCCL_DEBUG=INFO \
  -x NCCL_IB_HCA=mlx5 \
  ./build/all_reduce_perf -b 8 -e 8G -f 2 -g 1
```

Here `-g 1` means each rank drives one GPU. Choose the `NCCL_IB_HCA` names from the output of `ibstat`. Under Slurm, run the same binary with `srun` instead of `mpirun`. Use the same environment variables the real job will use, or the test will not show the real path.

### Reading the output

Each row is one message size. The main columns are:

- **size** and **count**: the message in bytes and in elements.
- **time**, **algbw** and **busbw**: measured for an out-of-place run and an in-place run.
- **#wrong**: the number of wrong results. It should always be zero.

`busbw` is the number to compare with the fabric. For all-reduce it is `algbw × 2(n−1)/n`, where `n` is the number of ranks. Compare it with the combined rate of the ports each node uses. Large sizes matter most for training. Small sizes show latency.

A healthy run ramps up as the size grows and levels off near the link rate. A low plateau, a noisy curve or a result far below the expected rate usually points to one of these causes: a bad port, the wrong HCA selected, or a fallback to TCP.

### Checking which transport NCCL chose

Run with `NCCL_DEBUG=INFO` and read the log:

- A line that mentions `NET/IB` means NCCL is using InfiniBand.
- A line that mentions `NET/Socket` means NCCL fell back to TCP. Fix this before you benchmark anything else.

If GPUDirect RDMA is not in use, check that the `nvidia_peermem` kernel module is loaded with `lsmod | grep nvidia_peermem`.

These variables are useful when you diagnose a problem:

- **`NCCL_IB_HCA`**: limits which InfiniBand devices NCCL may use.
- **`NCCL_SOCKET_IFNAME`**: sets the interface for bootstrap and socket traffic.
- **`NCCL_IB_DISABLE=1`**: forces the TCP path. Use it only to compare against InfiniBand, not in production.
- **`NCCL_TOPO_DUMP_FILE`**: writes the topology that NCCL detected to an XML file, so you can compare it with `nvidia-smi topo -m`.

### Related checks

- **`ibdiagnet`** sweeps the whole fabric and reports problems it finds. It comes with the InfiniBand diagnostics package.
- **`perfquery`** reads a port's error counters. Rising counters on one port often point to a cable or transceiver.
- **`ib_write_bw`** from the earlier section tests one link on its own. If `all_reduce_perf` is much slower than the link tests, the problem is in the collective or its configuration, not in the wire.

## Advice for anyone starting out

Measure the fabric on its own first, then measure the application. If the application is slow, it is much easier to find the cause when you already know the network delivers what it should.
