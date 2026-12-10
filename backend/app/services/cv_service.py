import io
import json
from pathlib import Path

import timm
import torch
from PIL import Image, UnidentifiedImageError
from safetensors.torch import load_file
from torchvision import transforms

IMAGENET_MEAN = (0.485, 0.456, 0.406)
IMAGENET_STD = (0.229, 0.224, 0.225)
VALID_POLICIES = {"70%", "80%", "90%"}


class PlantVisionService:
    def __init__(self, model_dir: Path):
        self.model_dir = Path(model_dir)
        with (self.model_dir / "config.json").open(encoding="utf-8") as config_file:
            self.config = json.load(config_file)

        self.classes: list[str] = self.config["classes"]
        self.healthy_classes = set(self.config.get("healthy_classes", []))
        self.thresholds = self.config["advice_thresholds"]
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.transform = transforms.Compose(
            [
                transforms.Resize(288),
                transforms.CenterCrop(256),
                transforms.ToTensor(),
                transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
            ]
        )
        self.models = self._load_ensemble()

    def _load_ensemble(self) -> list[torch.nn.Module]:
        models = []
        for seed in range(3):
            weight_path = self.model_dir / f"efficientnet_b0_seed{seed}.safetensors"
            model = timm.create_model(
                "efficientnet_b0", pretrained=False, num_classes=len(self.classes)
            )
            model.load_state_dict(load_file(str(weight_path), device="cpu"))
            model.to(self.device)
            model.eval()
            models.append(model)
        return models

    def predict(self, image_bytes: bytes, policy: str = "80%") -> dict:
        if policy not in VALID_POLICIES:
            raise ValueError("policy harus salah satu dari 70%, 80%, atau 90%")
        try:
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        except (UnidentifiedImageError, OSError) as exc:
            raise ValueError("File bukan gambar yang valid") from exc

        tensor = self.transform(image).unsqueeze(0).to(self.device)
        with torch.inference_mode():
            probabilities = [torch.softmax(model(tensor), dim=1) for model in self.models]
            mean_probabilities = torch.stack(probabilities).mean(dim=0).squeeze(0)
            confidence, class_index = torch.max(mean_probabilities, dim=0)

        confidence_value = float(confidence.item())
        label = self.classes[int(class_index.item())]
        threshold = float(self.thresholds[policy])
        return {
            "label": label,
            "confidence": round(confidence_value, 4),
            "is_healthy": label in self.healthy_classes,
            "needs_retake": confidence_value < threshold,
            "threshold_used": threshold,
            "policy": policy,
        }