# Beyond Shared Prototypes: Semantic-State Memory Experts for Camouflaged Object Detection

**Accepted at the [41st AAAI Conference on Artificial Intelligence (AAAI-27)](https://aaai.org/conference/aaai/aaai-27/).**

This repository contains the official implementation of **MoME** (*Mixture-of-Memory-Experts*), a framework that reformulates memory modeling for Camouflaged Object Detection (COD) as a *semantic-state specialization* problem.

Conventional memory mechanisms introduce dataset-level references beyond intra-image evidence, but their shared-prototype designs are at odds with camouflage-induced semantic ambiguity: foreground, background, and mixed-region patterns of markedly different difficulty are indiscriminately mixed into one memory space, retrieved uniformly, and updated without constraint — leading to semantic interference, weak hard-region discrimination, and memory drift. MoME instead organizes memory into three semantic-state experts and accesses them according to regional ambiguity.

## 📋 Overview

![Overall architecture of MoME](mome-figure-2.png)

*Figure 2. Overall architecture of MoME.*

MoME builds on a **frozen** visual backbone and comprises three key components:

- **SSMB (Semantic-State Memory Bank)** organizes foreground, background, and mixed-region patterns into specialized memory subspaces, suppressing the semantic interference caused by shared storage. Implemented as `SemanticStateMemoryBank` in `model/MoME.py`.
- **AAR (Adaptive Ambiguity-aware Retrieval)** matches the retrieval depth to regional ambiguity, applying fast retrieval to confident regions and deep retrieval to ambiguous ones. Implemented as `SemanticStateMemoryBank._retrieve_fast_slow`.
- **UME (Uncertainty-aware Memory Evolution)** refines the memory during training via reliability-weighted updates and anchor projection, preventing memory drift while keeping inference read-only and deterministic. Implemented as `SemanticStateMemoryBank.apply_updates_retrieval`.

Extensive experiments on three mainstream COD benchmarks (**CAMO**, **COD10K**, **NC4K**) show that MoME achieves new state-of-the-art performance with a frozen backbone and only **2.95M** trainable parameters.

## 📦 Requirements

```shell
pip install -r requirements.txt
```

Use a PyTorch and torchvision build compatible with your hardware. The `dinov3/`, `sam2/`, and `sam3/` directories contain the backbone implementations. See [Third-Party Notices](third_party_licenses/NOTICE.md) for their licenses.

## 📊 Dataset Preparation

Organize your datasets with the following layout (image and mask files must share the same basename):

```
datasets/
├── TrainDataset/
│   ├── Imgs/          # training images
│   └── GT/            # training masks
└── TestDataset/
    ├── CAMO/
    │   ├── Imgs/
    │   └── GT/
    ├── COD10K/
    │   ├── Imgs/
    │   └── GT/
    └── NC4K/
        ├── Imgs/
        └── GT/
```

## 🎯 Backbone Checkpoints

Download the pretrained checkpoint for the backbone you plan to use and set `BACKBONE_PATH` in its launcher.

- **DINOv3-ViT-L/16** (default): `dinov3_vitl16_pretrain_lvd1689m-8aa4cbdd.pth` — see the [DINOv3](https://github.com/facebookresearch/dinov3) repository.
- **SAM 3**: `sam3.pt` — see the [SAM 3](https://github.com/facebookresearch/sam3) repository.
- **SAM 2**: `sam2_hiera_large.pt` — see the [SAM 2](https://github.com/facebookresearch/sam2) repository.

## 🚀 Usage

Run the launchers from the repository root. Fill in the empty path variables at the top of each script or pass them as environment variables. Paths may contain spaces and do not require a trailing slash.

### 1. Build the Semantic-State Memory Bank (SSMB)

```shell
bash build_memory_bank.sh          # DINOv3 (default, used in the paper)
bash build_memory_bank_sam3.sh     # SAM 3
bash build_memory_bank_sam2.sh     # SAM 2
```

Set `IMAGE_ROOT`, `MASK_ROOT`, and `SAVE_PATH` in addition to `BACKBONE_PATH`. Each backbone needs its own memory bank. `VIS_DIR` is optional.

### 2. Train

```shell
bash train.sh          # DINOv3 (default, used in the paper)
bash train_sam3.sh     # SAM 3
bash train_sam2.sh     # SAM 2
```

Set `TRAIN_IMG`, `TRAIN_MASK`, `BACKBONE_PATH`, and `SAVE_DIR`. Set `MEMORY_INIT` to the matching backbone's offline SSMB to reproduce the training setup. Set both `VAL_IMAGE` and `VAL_MASK` to run validation and save `MoME-best.pth` in `SAVE_DIR`.

### 3. Test

```shell
bash test.sh          # DINOv3
bash test_sam3.sh     # SAM 3
bash test_sam2.sh     # SAM 2
```

Set `CHECKPOINT` to the trained MoME weights and `BACKBONE_PATH` to the corresponding pretrained backbone. Set `TEST_IMAGE_PATH`, `TEST_GT_PATH`, and `SAVE_PATH`. Prediction maps are written to `SAVE_PATH`. The `--save_slow_mask` option also saves AAR deep-retrieval and uncertainty heatmaps.

### 4. Evaluate

```shell
bash eval.sh
```

Set `PRED_PATH` to the prediction directory and `GT_PATH` to the matching ground-truth directory. Set `--dataset_name` in the launcher to the dataset being evaluated.

### 5. Run the Benchmark

```bash
pip install thop
python benchmark.py
```

## 🛠️ Directory Structure

```
.
├── model/
│   ├── MoME.py           # MoME architecture, memory experts, and retrieval
│   └── encoder.py       # Backbone builders
├── build_memory_bank.py  # Offline SSMB construction (dinov3 / sam3 / sam2)
├── memory_bank_utils.py  # Shared helpers (k-means, loading, visualization)
├── train.py              # Training with online memory evolution (UME)
├── test.py               # Inference
├── eval.py               # Evaluation metrics
├── dataset.py            # Data loading / augmentation
├── build_memory_bank{,_sam3,_sam2}.sh  # SSMB construction launchers
├── train{,_sam3,_sam2}.sh              # training launchers
├── test{,_sam3,_sam2}.sh               # inference launchers
├── eval.sh                             # evaluation
├── dinov3/               # Vendored DINOv3 backbone
├── sam2/                 # Vendored SAM 2 backbone
├── sam2_configs/         # SAM 2 model configs
└── sam3/                 # Vendored SAM 3 backbone
```

## 📈 Prediction Results

🔗 [Download MoME prediction maps from Baidu Netdisk](https://pan.baidu.com/s/184qQ9ks1fSZxFaGTducrZA?pwd=m396)

Extraction code: `m396`

## 📖 Citation

```bibtex
@inproceedings{zhao2027mome,
  title     = {Beyond Shared Prototypes: Semantic-State Memory Experts for Camouflaged Object Detection},
  author    = {Zhao, Yu and Sun, Fuming and Zhang, Guohui and Sun, Jing and Bo, Chunjuan},
  booktitle = {Proceedings of the AAAI Conference on Artificial Intelligence},
  year      = {2027}
}
```

## 📄 License

See [LICENSE.txt](LICENSE.txt) and [Third-Party Notices](third_party_licenses/NOTICE.md).
