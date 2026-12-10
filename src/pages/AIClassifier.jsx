import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Upload, ImagePlus, ScanSearch, Recycle, Leaf, Trash2, ShieldAlert,
  CheckCircle2, Clock3, Search, FileImage, X, ArrowRight, Sparkles,
  RotateCcw, TrendingUp, PackageCheck
} from "lucide-react";
import "./ai-classifier.css";

const categories = [
  { name: "Plastic", count: 42, color: "#15994d" },
  { name: "Paper", count: 28, color: "#4f8df7" },
  { name: "Organic", count: 18, color: "#f5a623" },
  { name: "Metal", count: 12, color: "#9b7bea" },
];

const historySeed = [
  { name: "Plastic bottle", category: "Plastic", confidence: 98, time: "Today, 10:42 AM", color: "plastic", icon: "♻" },
  { name: "Cardboard box", category: "Paper", confidence: 96, time: "Today, 10:18 AM", color: "paper", icon: "▤" },
  { name: "Food scraps", category: "Organic", confidence: 94, time: "Today, 09:56 AM", color: "organic", icon: "♧" },
  { name: "Aluminium can", category: "Metal", confidence: 97, time: "Today, 09:31 AM", color: "metal", icon: "◉" },
];

function recommendation(category) {
  const data = {
    Mixed: { icon: Trash2, title: "Mixed waste", text: "Separate wet, dry and hazardous items before disposal.", bin: "Sort into separate bins", color: "gray" },
    Plastic: { icon: Recycle, title: "Recyclable plastic", text: "Empty and rinse containers.", bin: "Blue / dry waste bin", color: "green" },
    Paper: { icon: PackageCheck, title: "Paper recycling", text: "Keep paper dry and flatten boxes.", bin: "Paper recycling bin", color: "blue" },
    Organic: { icon: Leaf, title: "Compostable waste", text: "Separate food scraps from packaging.", bin: "Green / wet waste bin", color: "yellow" },
    Metal: { icon: Recycle, title: "Recyclable metal", text: "Empty cans before disposal.", bin: "Dry recycling bin", color: "purple" },
    Glass: { icon: Recycle, title: "Recyclable glass", text: "Rinse and handle carefully.", bin: "Dry recycling bin", color: "blue" },
    Hazardous: { icon: ShieldAlert, title: "Hazardous waste", text: "Keep it away from other waste.", bin: "Hazardous waste point", color: "yellow" },
    General: { icon: Trash2, title: "General waste", text: "Keep it apart from recyclables.", bin: "General waste bin", color: "gray" },
  };
  return data[category] || data.General;
}

export default function AIClassifier() {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState(historySeed);
  const [error, setError] = useState("");

  useEffect(() => {
    if (file) classifyImage();
  }, [file]);

  function chooseFile(selected) {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setError("Please select an image file such as JPG, PNG, or WEBP.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10 MB.");
      return;
    }
    setError("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
  }

  async function classifyImage() {
    if (!file) {
      setError("Upload a waste image first.");
      return;
    }
    setError("Analysing image, please wait...");
    setResult(null);

    const form = new FormData();
    form.append("image", file);
    const base = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

    try {
      const { data } = await axios.post(`${base}/api/ai/classify-image`, form);
      setResult(data);
      setHistory((old) => [
        { name: file.name, category: data.category, time: "Just now", color: data.category.toLowerCase(), icon: "♻" },
        ...old,
      ].slice(0, 5));
      setError("");
    } catch {
      setError("Classification failed. Check the backend terminal.");
    }
  }
}
function resetUpload(){}