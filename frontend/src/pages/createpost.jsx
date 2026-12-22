
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import "../createpost.css";

function CreatePost() {
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Image select karna aur preview show karna
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      setError("Please select a valid image!");
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB!");
      return;
    }

    setError("");
    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  // Create Post
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!image && !caption.trim()) {
      setError("Please select an image or write a caption!");
      return;
    }

    try {
      setLoading(true);

      // FormData Multer ke liye
      const formData = new FormData();

      if (image) {
        formData.append("image", image);
      }

      formData.append("caption", caption);

      formData.append(
        "hashtags",
        hashtags
          .split(",")
          .map((tag) => tag.trim().replace(/^#/, ""))
          .filter(Boolean)
          .join(",")
      );

      // Backend API
      await API.post("/posts", formData);

      alert("Post created successfully!");

      navigate("/home");

    } catch (err) {
      console.log("Post error:", err);

      setError(
        err.response?.data?.message ||
        "Post creation failed!"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-container">
      <div className="create-card">

        <h1>Create New Post</h1>

        <p>Share your moments with everyone!</p>

        {error && (
          <p className="create-error">{error}</p>
        )}

        <form onSubmit={handleSubmit}>

          {/* Image Upload */}
          <label>Select Image</label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          {/* Image Preview */}
          {preview && (
            <img
              src={preview}
              alt="Selected Preview"
              className="image-preview"
            />
          )}

          {/* Caption */}
          <label>Caption</label>

          <textarea
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />

          {/* Hashtags */}
          <label>Hashtags</label>

          <input
            type="text"
            placeholder="nature, photography, green"
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
          />

          {/* Submit */}
          <button type="submit" disabled={loading}>
            {loading ? "Posting..." : "Share Post"}
          </button>

        </form>

        <Link to="/home" className="back-link">
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default CreatePost;
