
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../createstory.css";

function CreateStory() {
  const navigate = useNavigate();

  // Selected image aur preview
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  // Loading state
  const [loading, setLoading] = useState(false);

  // Gallery se image select karna
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Story upload karna
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please select an image first");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("image", image);

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/stories",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Story uploaded successfully!");

      navigate("/home");
    } catch (error) {
      console.log(error);
      alert(
        error.response?.data?.message ||
        "Story upload failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-story-page">

      <div className="create-story-box">

        <h2>Create Story</h2>

        <form onSubmit={handleSubmit}>

          {/* Image Preview */}
          <div className="story-preview">

            {preview ? (
              <img src={preview} alt="Story Preview" />
            ) : (
              <p>Select an image for your story</p>
            )}

          </div>

          {/* Gallery Input */}
          <label className="choose-story-btn">
            Choose Image

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />
          </label>

          {/* Submit Button */}
          <button
            type="submit"
            className="submit-story-btn"
            disabled={loading}
          >
            {loading ? "Uploading..." : "Share Story"}
          </button>

          <button
            type="button"
            className="cancel-story-btn"
            onClick={() => navigate("/home")}
          >
            Cancel
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateStory;
