---
title: Checking GPU health with nvidia-smi before a node takes work
date: 2026-11-08
summary: A practical checklist for reading nvidia-smi output on H100 nodes: health, utilisation, topology and the checks to run before a node takes workloads.
tags: [gpu, nvidia, infrastructure]
---

On a GPU node, `nvidia-smi` is the first tool to reach for. It is quick, it ships with the driver, and it answers the questions that matter before a node takes real work: is every GPU visible, is it healthy, and are the links between GPUs what I expect?

## The basic view

Running `nvidia-smi` with no arguments prints one block per GPU. The fields worth checking first are:

- **Persistence mode and power state:** a GPU that drops out of a stable state shows up here as well as in logs.
- **Temperature and power draw:** a GPU running hot under light load is an early warning.
- **Memory used and total:** leftover allocations from a crashed job are common, and they block the next workload.
- **Processes:** any process listed on a GPU that should be idle needs explaining.

## Querying only what you need

For scripts and dashboards, a CSV query is easier to parse than the default table:

```bash
nvidia-smi --query-gpu=index,name,temperature.gpu,utilization.gpu,memory.used,memory.total --format=csv
```

A useful health check compares the GPU count with the count expected for the node. A missing GPU is easier to catch this way than with any single metric.

## Checking ECC errors

Uncorrectable memory errors are a reason to drain a node, not to wait and see. The ECC section is available with:

```bash
nvidia-smi -q -d ECC
```

Correctable errors are worth tracking over time. A sudden rise on one GPU is a stronger signal than a single count.

## Reading the topology

Multi-GPU workloads depend on how the GPUs are connected, so it is worth checking the topology matrix every time:

```bash
nvidia-smi topo -m
```

Entries such as `NV#` mean the two GPUs are linked by NVLink. `PIX`, `PHB` and `SYS` mean the traffic goes over PCIe, through a bridge or across the CPU sockets, which is slower. If a workload is meant to run inside one NVLink domain and the matrix shows otherwise, the placement is wrong before the job even starts.

## A simple rule

A node should only take work after the GPU count, ECC state and topology match what it was provisioned with. The checks take under a minute, and they catch most of the problems that would otherwise show up as a failed job an hour later.

> The exact output and field names change between driver versions, so check `nvidia-smi --help` on the version you run.
