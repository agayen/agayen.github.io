---
title: NVLink domains and sub-cluster networking for isolated GPU workloads
date: 2026-11-22
summary: Inside one server, GPUs talk over NVLink. Across a fleet, you may need to split them into isolated groups. This post covers both, and why the boundaries matter.
tags: [nvlink, gpu, kubernetes]
---

A GPU server is a small cluster in its own right. Its GPUs are linked by NVLink, which is much faster than the PCIe path to the CPU. Once you have many such servers, you also need to decide which GPUs may talk to each other at all. Both questions come down to boundaries, and getting them wrong shows up as either poor performance or workloads that interfere with each other.

## NVLink domains

On systems with NVSwitch, every GPU can reach the others through the switch fabric. The NVLink Fabric Manager is the service that sets up those connections. It can group GPUs into partitions, and each partition works as a domain: GPUs in the same domain can communicate over NVLink, and GPUs in different domains cannot.

This is useful when a single workload needs a fixed number of GPUs, or when two tenants should never share a fabric. The cost is that a workload spanning two domains has to go over the slower network path. Placement decisions should follow the partitions, not the other way round.

## Checking what the fabric looks like

The topology matrix from `nvidia-smi topo -m` shows the current connections between GPUs. Before scheduling a job that expects NVLink, confirm that the GPUs it is assigned belong to the same domain. The matrix is a quick check, and it avoids a job that runs slowly for no visible reason.

## Sub-cluster networking

Partitioning the GPUs is one layer. The other is the network around them. Sub-cluster networking means each group of GPU nodes gets its own network scope, so that workloads in one cluster cannot reach the nodes or the traffic of another. In practice this combines:

- **Separate network segments or routing rules** for each cluster.
- **Scheduling constraints** so that a workload only lands on nodes in its own cluster.
- **Consistent naming and labels**, so the scheduler, the network configuration and the monitoring all agree on which nodes belong together.

## Where the boundary breaks

The most common mistake is to set up the partitions and the network scopes separately and forget to make them match. A node can then be in one NVLink domain but on a network that belongs to another cluster. The workload runs, but it is neither isolated nor fast. Treat the NVLink partition, the network scope and the scheduling label as one decision, and check all three together when you change any of them.
