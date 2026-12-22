
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import "../profile.css";

function Profile() {
  const navigate = useNavigate();

  // Profile data
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [posts, setPosts] = useState([]);
  const [postsCount, setPostsCount] = useState(0);

  // Loading and messages
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load profile
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await API.get("/users/profile/me");
        const user = response.data.user;

        setUsername(user.username || "");
        setBio(user.bio || "");
        setProfilePicture(user.profilePicture || "");
        setPosts(response.data.posts || []);
        setPostsCount(response.data.postsCount || 0);

      } catch (err) {
        setError(
          err.response?.data?.message || "Profile loading failed"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Select profile picture
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB");
      return;
    }

    setError("");
    setImage(selectedImage);

    // Show selected image preview
    setPreview(URL.createObjectURL(selectedImage));
  };

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!username.trim()) {
      setError("Username cannot be empty");
      return;
    }

    try {
      setSaving(true);

      // FormData sends text and image together
      const formData = new FormData();

      formData.append("username", username.trim());
      formData.append("bio", bio.trim());

      if (image) {
        formData.append("profilePicture", image);
      }

      const response = await API.put(
        "/users/profile/me",
        formData
      );

      const updatedUser = response.data.user;

      setProfilePicture(updatedUser.profilePicture || "");
      setImage(null);
      setPreview("");

      // Update saved user information
      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          ...updatedUser,
        })
      );

      setMessage("Profile updated successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message || "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2>Loading profile...</h2>;
  }

  return (
    <div className="profile-container">

      <Link to="/home">← Back to Home</Link>

      <h1>My Profile</h1>

      {/* Profile information */}
      <div className="profile-info">

        {preview || profilePicture ? (
          <img
            src={preview || profilePicture}
            alt="Profile"
            className="profile-picture"
          />
        ) : (
          <div className="default-profile-picture">
            {username.charAt(0).toUpperCase()}
          </div>
        )}

        <h2>{username}</h2>
        <p>{bio || "No bio added yet."}</p>

        <p>
          <strong>{postsCount}</strong> Posts
        </p>
      </div>

      {/* Edit profile form */}
      <form onSubmit={handleUpdate} className="profile-form">

        <h2>Edit Profile</h2>

        <label>Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
        />

        <label>Bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Write something about yourself"
        />

        <label>Profile Picture</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Update Profile"}
        </button>

      </form>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}

      {/* My posts */}
      <div className="profile-posts">
        <h2>My Posts</h2>

        {posts.length === 0 ? (
          <p>You have not created any posts yet.</p>
        ) : (
          <div className="profile-posts-list">
            {posts.map((post) => (
              <div key={post._id} className="profile-post-card">

                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt="My post"
                    className="profile-post-image"
                  />
                )}

                <p>{post.caption}</p>
                <p> {post.likes?.length || 0} Likes</p>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default Profile;
