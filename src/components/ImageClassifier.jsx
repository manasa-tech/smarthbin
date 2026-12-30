import { useEffect, useState } from "react";

export default function ImageClassifier() {
  const [result, setResult] = useState("");

  useEffect(() => {
    async function classify(img) {
      setResult("Scanning your image... please wait.");
      try {
        const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth * scale;
        canvas.height = img.naturalHeight * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const res = await fetch("http://localhost:11434/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "gemma3:4b",
            stream: false,
            messages: [{
              role: "user",
              content: "Look at this photo of waste. List the items you can see. Then give a rough visual estimate of the share of Organic, Recyclable, Hazardous and Other waste, adding up to 100 percent. An approximate guess is fine. Call it an estimate. Then say how to dispose of each group. Plain text, no asterisks, under 150 words.",
              images: [canvas.toDataURL("image/jpeg", 0.9).split(",")[1]],
            }],
          }),
        });
        if (!res.ok) throw new Error(res.status);
        setResult((await res.json()).message.content);
      } catch (err) {
        setResult("Could not scan the image: " + err.message);
      }
    }

    function handle(e) {
      const button = e.target.closest("button");
      if (!button || !/Run .*Classification/i.test(button.textContent)) return;
      const img = [...document.images].find((i) => /^(blob:|data:image\/(?!svg))/.test(i.src));
      if (!img) return;
      e.preventDefault();
      e.stopPropagation();
      classify(img);
    }

    document.addEventListener("click", handle, true);
    return () => document.removeEventListener("click", handle, true);
  }, []);

  if (!result) return null;
  return (
    <div style={{ position: "fixed", top: "15%", left: "50%", transform: "translateX(-50%)", width: "min(520px, 90vw)", maxHeight: "70vh", overflow: "auto", background: "#fff", color: "#111f3a", border: "2px solid #079c4b", borderRadius: 12, padding: 20, zIndex: 5000, boxShadow: "0 10px 40px rgba(0,0,0,.25)" }}>
      <h3>AI Image Result (Gemma 3)</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>{result}</p>
      <button type="button" onClick={() => setResult("")}>Close</button>
    </div>
  );
}
