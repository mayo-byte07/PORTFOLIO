---
title: "Computing Convergence Method (CCM)"
slug: "computing-convergence-method"
description: "A low-level performance study of base-2 logarithm calculation on Raspberry Pi 4 (ARM Cortex-A72)—moving from log2() to fixed-point math, a precomputed LUT, and ARM NEON vector loads."
date: "2026-10-15"
author: "Piyush Singh"
tags:
  - arm
  - neon
  - raspberry-pi
  - c
  - performance
  - embedded
draft: false
repoUrl: "https://github.com/mayo-byte07/computing_convergence_method"
hardware: "Raspberry Pi 4 Model B (8 GB) / BCM2711 / Cortex-A72"
---

## Prelude

### Table of contents

- [Motivation](#motivation)
- [My idealized CCM implementation](#my-idealized-ccm-implementation)
- [The implementation](#the-implementation)
- [Example use case](#example-use-case)
- [Building, inspecting assembly, and profiling](#building-inspecting-assembly-and-profiling)
- [Results and accuracy testing](#results-and-accuracy-testing)
- [Disclaimer](#disclaimer)

### Links

- [GitHub repository](https://github.com/mayo-byte07/computing_convergence_method)
- [Portfolio](https://mayoportfolio.vercel.app)

---

## Motivation

Computing `log₂(x)` is one of those numerical operations that looks trivial on paper—you `#include <math.h>`, call `log2()`, and move on with your day.

On constrained or embedded hardware, though, the cost underneath that single function call actually matters. Floating-point operations, runtime constant calculation, memory access patterns, branching, and instruction count all add up when you're running on ARM-based edge hardware instead of a desktop CPU.

That made me want to take the **Computing Convergence Method (CCM)** and run a staged, low-level performance study directly on a **Raspberry Pi 4 Model B (8 GB)**—powered by the **Broadcom BCM2711** and a quad-core 64-bit **ARM Cortex-A72** processor (1.8 GHz target specification). Rather than jumping straight to hand-tuned intrinsics and calling it a day, I wanted to change one layer at a time and measure what actually moved using Linux `perf` and generated ARM assembly.

---

## My idealized CCM implementation

Below is a small glimpse into how I structured the progression before touching NEON intrinsics:

- Staged and easy to compare.
  - Every optimization lives in its own standalone C file with its own `main()`.
  - Clear progression from standard library baseline to low-level ARM tuning.
  - Generated ARM assembly saved alongside each stage so you can inspect what the compiler actually emitted.
- Friendly to constrained ARM hardware.
  - Avoid unnecessary floating-point intermediate state.
  - Precompute logarithm constants offline instead of regenerating them at runtime.
  - Take advantage of loop restructuring, register hints, and ARM NEON vector loads in the final stage.
- Honest about accuracy and measurement tradeoffs.
  - Track numerical error against `log2()` with a dedicated accuracy tester.
  - Keep raw Linux `perf` counter reports checked into the repo instead of only quoting a headline number.
  - Call out where measurements, input domains, or hardware counters have limitations.

---

## The implementation

To keep each experiment isolated and easy to inspect, the repository is laid out like this:

```text
computing_convergence_method/
├── asm/       # Generated ARM assembly for the implementation stages
├── assets/    # Plots and visual assets
├── scripts/
│   ├── gen_lut.py
│   └── run.sh # Original remote Raspberry Pi runner (machine-specific)
├── src/
│   ├── 1_base.c
│   ├── 2_unoptimized.c
│   ├── 3_fixed_point_arithmetic.c
│   ├── 4_defined_lut.c
│   ├── 5_general_optimizations.c
│   └── accuracy_tester.c
└── stats/     # Captured Linux perf reports
```

Rather than cramming five strategies behind `#ifdef` flags in one giant file, the study steps through five clean stages plus an accuracy tester:

| Stage | Source file | What it demonstrates |
| --- | --- | --- |
| 1. Baseline | `src/1_base.c` | Uses the C math library's `log2()` as a reference baseline. |
| 2. Unoptimized CCM | `src/2_unoptimized.c` | Iterative CCM implementation with a dynamically calculated floating-point LUT. |
| 3. Fixed-point arithmetic | `src/3_fixed_point_arithmetic.c` | Replaces floating-point intermediate state with scaled `int32_t` arithmetic. |
| 4. Predefined LUT | `src/4_defined_lut.c` | Embeds precomputed constants to avoid calculating the LUT at runtime. |
| 5. General optimizations | `src/5_general_optimizations.c` | Uses fixed-point state, ARM NEON vector loads, loop restructuring, and other low-level changes. |
| Accuracy tester | `src/accuracy_tester.c` | Compares CCM output with the standard library's `log2()` across 1,000 generated test inputs. |

### Fixed-point representation

Once stage 3 drops the floating-point intermediate state, everything moves into scaled `int32_t` integers using:

- `K = 16`
- `SCALE_FACTOR = 2^(K-1) = 32768`

Each lookup constant approximates:

```text
log₂(1 + 2⁻ⁱ) × 32768
```

Running `scripts/gen_lut.py` prints the 15 scaled constants used by this 16-bit-precision lookup table so they can be embedded directly into the C source in stage 4 instead of calling math routines at startup.

---

## Example use case

Suppose you're working on an embedded or edge application running on a Raspberry Pi 4—say, a signal-processing pipeline or sensor node—where you want to evaluate whether replacing a standard `log2()` call with a fixed-point CCM approximation makes sense.

Instead of blindly adopting an "optimized" snippet from the internet, you can step through the repository's stages on your target ARM64 board:

1. **Measure the baseline (`1_base.c`)** to see what `libm`'s `log2()` costs in cycles, instructions, branch misses, page faults, and task clock on your exact hardware.
2. **Switch to fixed-point and a static LUT (`3_fixed_point_arithmetic.c` and `4_defined_lut.c`)** to remove floating-point intermediate state and runtime table generation—and immediately check whether your input domain fits within `K = 16` precision.
3. **Inspect the NEON-oriented variant (`5_general_optimizations.c`)** alongside its generated Cortex-A72 assembly to see how loop restructuring, register hints, and vector loads change the emitted instructions and `perf` counters.

This is built as an experimental study workflow, not a drop-in library—so the hard-coded demonstration inputs act as a blueprint you adapt and validate against your own workload.

---

## Building, inspecting assembly, and profiling

The environment used for these experiments targets:

- **Board:** Raspberry Pi 4 Model B (8 GB)
- **SoC / CPU:** Broadcom BCM2711, quad-core 64-bit ARM Cortex-A72 (1.8 GHz target spec)
- **Software:** Linux (Raspberry Pi OS or compatible ARM64 distro), GCC with ARM NEON intrinsic support, GNU binutils, Linux `perf`, and Python 3

### 1. Clone the repository

```bash
git clone [https://github.com/mayo-byte07/computing_convergence_method.git](https://github.com/mayo-byte07/computing_convergence_method.git)
cd computing_convergence_method
```

### 2. Build individual stages

Each source file contains its own `main()`, so compile one at a time. On the Raspberry Pi 4 (or a compatible ARM64 Linux machine):

```bash
# Baseline
gcc -O3 -Wall -Wextra src/1_base.c -o base -lm
./base

# Early CCM variants
gcc -O3 -Wall -Wextra src/2_unoptimized.c -o ccm_unoptimized -lm
gcc -O3 -Wall -Wextra src/3_fixed_point_arithmetic.c -o ccm_fixed_point -lm
gcc -O3 -Wall -Wextra src/4_defined_lut.c -o ccm_defined_lut
```

Both `src/5_general_optimizations.c` and `src/accuracy_tester.c` include `arm_neon.h`, so compile them on an ARM target with NEON support:

```bash
gcc -O3 -Wall -Wextra -mcpu=cortex-a72 -march=armv8-a \
  src/5_general_optimizations.c -o ccm_optimized

gcc -O3 -Wall -Wextra -mcpu=cortex-a72 -march=armv8-a \
  src/accuracy_tester.c -o accuracy_tester -lm
```

Then run whichever binary you want to inspect:

```bash
./ccm_unoptimized
./ccm_fixed_point
./ccm_defined_lut
./ccm_optimized
./accuracy_tester
```

### 3. Generate LUT constants and inspect assembly

To regenerate the 15 scaled lookup-table constants:

```bash
python3 scripts/gen_lut.py
```

To inspect the ARM assembly GCC emits for the final stage:

```bash
gcc -S -O3 -mcpu=cortex-a72 -march=armv8-a \
  src/5_general_optimizations.c -o optimized.s
```

### 4. Capture Linux `perf` counters

On a Linux system with `perf` installed and permissions configured:

```bash
perf stat -r 5 ./ccm_optimized
```

To save a report file:

```bash
perf stat -o optimized_perf_report.txt ./ccm_optimized
```

*(Note: `scripts/run.sh` in the repo is the original remote SSH runner with machine-specific settings and paths—treat the manual commands above as the portable starting point.)*

---

## Results and accuracy testing

### Captured `perf` counters (10 August 2024)

The table below compares the checked-in **baseline** (`1_base.c`) and **final general-optimization** (`5_general_optimizations.c`) reports stored in `stats/` (alongside the unoptimized CCM, fixed-point, and predefined-LUT reports):

| Metric | Baseline | Final variant | Change |
| --- | ---: | ---: | ---: |
| Page faults | 55 | 46 | 16.4% fewer |
| CPU cycles | 379,156 | 323,445 | 14.7% fewer |
| Instructions | 104,739 | 85,037 | 18.8% fewer |
| Branch misses | 2,536 | 2,010 | 20.7% fewer |
| Task clock | 1.05 ms | 0.89 ms | 15.2% lower |

A few important caveats when reading those numbers:

- **Aggregate headline vs. individual rows:** The project's reported headline cites up to a **43% improvement across five performance metrics**. That aggregate is not directly derivable from the five baseline-to-final rows above, and shouldn't be read as a 43% reduction in every individual metric—always check the raw reports in `stats/` when comparing counters directly.
- **Branch counter availability:** Linux `perf` reports total branch counts as `<not supported>` on this setup. The recorded counter is **branch misses**, not total branches.
- **Single historical runs:** These are recorded measurements from checked-in runs, not a controlled statistical benchmark suite. Runtime, CPU frequency, background load, kernel, compiler, and tool versions all affect numbers. For tighter comparisons, run multiple repetitions with the same flags, workload, and conditions, and report median and range.

### Accuracy tester caveats

`src/accuracy_tester.c` runs 1,000 generated inputs against the C math library's `log2()`, printing each case alongside the mean percentage difference.

There is one subtle catch: the generator currently samples values from `0` to `100`. Because `log₂(0)` is undefined and the percentage-difference formula divides by the reference result, values at or very near zero can make the reported percentage difference invalid or unstable. If you want to push validation further, a few worthwhile upgrades are:

1. Excluding zero and explicitly defining the supported input domain.
2. Measuring **absolute error** alongside relative error.
3. Testing boundary values and inputs near powers of two.
4. Fixing the random seed for repeatable runs.
5. Reporting maximum, mean, and percentile error.

---

## Disclaimer

This repository is an experimental implementation study, **not** a drop-in replacement for the standard math library. The C programs use hard-coded demonstration inputs, do not expose a shared library or stable public API, and the final stage is ARM NEON-specific. Because fixed-point arithmetic has finite precision and range, you are responsible for defining and validating your supported input domain before relying on any approximation.

Note on licensing: there is currently **no license file** in the repository. Unless a license is added, assume standard copyright applies and that reuse, distribution, and modification are not automatically permitted.
