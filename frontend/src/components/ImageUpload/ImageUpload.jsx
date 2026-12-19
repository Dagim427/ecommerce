import { useState } from "react";
import styles from "./ImageUpload.module.css";

function ImageUpload({ onUpload }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!image) {
      alert("Please select an image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/products/upload-image",
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      onUpload(data.image);

      alert("Image uploaded successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>
        Select Product Image
        <input type="file" accept="image/*" onChange={handleImageChange} />
      </label>

      {preview && (
        <img src={preview} alt="Product preview" className={styles.preview} />
      )}

      <button
        type="button"
        onClick={handleUpload}
        disabled={!image || loading}
        className={styles.button}
      >
        {loading ? "Uploading..." : "Upload Image"}
      </button>
    </div>
  );
}

export default ImageUpload;
