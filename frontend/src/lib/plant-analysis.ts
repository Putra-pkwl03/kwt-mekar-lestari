type PlantLabelInfo = { crop: string; condition: string };

const plantLabels: Record<string, PlantLabelInfo> = {
  "Apple Scab Leaf": { crop: "Apel", condition: "indikasi kudis apel" },
  "Apple leaf": { crop: "Apel", condition: "daun" },
  "Apple rust leaf": { crop: "Apel", condition: "indikasi karat daun" },
  "Bell_pepper leaf": { crop: "Paprika", condition: "daun" },
  "Bell_pepper leaf spot": { crop: "Paprika", condition: "indikasi bercak daun" },
  "Blueberry leaf": { crop: "Blueberry", condition: "daun" },
  "Cherry leaf": { crop: "Ceri", condition: "daun" },
  "Corn Gray leaf spot": { crop: "Jagung", condition: "indikasi bercak daun abu-abu" },
  "Corn leaf blight": { crop: "Jagung", condition: "indikasi hawar daun" },
  "Corn rust leaf": { crop: "Jagung", condition: "indikasi karat daun" },
  "Peach leaf": { crop: "Persik", condition: "daun" },
  "Potato leaf early blight": { crop: "Kentang", condition: "indikasi hawar awal" },
  "Potato leaf late blight": { crop: "Kentang", condition: "indikasi hawar akhir" },
  "Raspberry leaf": { crop: "Raspberry", condition: "daun" },
  "Soyabean leaf": { crop: "Kedelai", condition: "daun" },
  "Squash Powdery mildew leaf": { crop: "Labu", condition: "indikasi embun tepung" },
  "Strawberry leaf": { crop: "Stroberi", condition: "daun" },
  "Tomato Early blight leaf": { crop: "Tomat", condition: "indikasi hawar awal" },
  "Tomato Septoria leaf spot": { crop: "Tomat", condition: "indikasi bercak Septoria" },
  "Tomato leaf": { crop: "Tomat", condition: "daun" },
  "Tomato leaf bacterial spot": { crop: "Tomat", condition: "indikasi bercak bakteri" },
  "Tomato leaf late blight": { crop: "Tomat", condition: "indikasi hawar akhir" },
  "Tomato leaf mosaic virus": { crop: "Tomat", condition: "indikasi virus mosaik" },
  "Tomato leaf yellow virus": { crop: "Tomat", condition: "indikasi virus kuning" },
  "Tomato mold leaf": { crop: "Tomat", condition: "indikasi kapang daun" },
  "Tomato two spotted spider mites leaf": { crop: "Tomat", condition: "indikasi tungau" },
  "grape leaf": { crop: "Anggur", condition: "daun" },
  "grape leaf black rot": { crop: "Anggur", condition: "indikasi busuk hitam" },
};

const healthyPlantLabels = new Set([
  "Apple leaf",
  "Bell_pepper leaf",
  "Blueberry leaf",
  "Cherry leaf",
  "Peach leaf",
  "Raspberry leaf",
  "Soyabean leaf",
  "Strawberry leaf",
  "Tomato leaf",
  "grape leaf",
]);

export function getPlantLabelInfo(label: string): PlantLabelInfo {
  return plantLabels[label] || { crop: "Tanaman", condition: label.replaceAll("_", " ") };
}

export function formatPlantLabel(label: string): string {
  const info = getPlantLabelInfo(label);
  return `${info.crop} · ${info.condition}`;
}

export function getPlantLabelHealth(label: string): boolean | null {
  if (!plantLabels[label]) return null;
  return healthyPlantLabels.has(label);
}