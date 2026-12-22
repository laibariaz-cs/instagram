
import { useEffect, useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  FaHeart,
  FaRegHeart,
  FaComment,
  FaShare,
  FaEdit,
  FaTrash,
  FaUser,
  FaSignOutAlt,
  FaPaperPlane,
  FaEllipsisV,
  FaPlus,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import API from "../services/api";
import { UserContext } from "../context/usercontext.jsx";
import "../home.css";

function Home() {
  const navigate = useNavigate();

  // Current user aur logout function
  const { user, logoutUser } = useContext(UserContext);

  const username = user?.username || "";
  const currentUserId = user?._id || user?.id || "";

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Stories states
  const [stories, setStories] = useState([]);
  const [activeStoryGroup, setActiveStoryGroup] = useState(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);

  // Comments states
  const [openComments, setOpenComments] = useState({});
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState({});

  // Edit states
  const [editingPostId, setEditingPostId] = useState(null);
  const [editCaption, setEditCaption] = useState("");
  const [editHashtags, setEditHashtags] = useState("");

  // Three dots menu
  const [openMenuPostId, setOpenMenuPostId] = useState(null);

  // Posts aur stories load karna
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token || !user) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        // Posts aur Stories dono load karo
        const [postResponse, storyResponse] = await Promise.all([
          API.get("/posts"),
          API.get("/stories"),
        ]);

        setPosts(postResponse.data.posts || []);
        setStories(storyResponse.data.stories || []);

      } catch (error) {
        console.log("Data loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, user]);

  // Stories ko users ke hisaab se group karna
  const storyGroups = stories.reduce((groups, story) => {
    const authorId = story.author?._id || story.author;

    if (!authorId) return groups;

    const existingGroup = groups.find(
      (group) => String(group.userId) === String(authorId)
    );

    if (existingGroup) {
      existingGroup.stories.push(story);
    } else {
      groups.push({
        userId: authorId,
        username: story.author?.username || "User",
        profilePicture: story.author?.profilePicture || "",
        stories: [story],
      });
    }

    return groups;
  }, []);

  // Apni stories ko sab se pehle display karna
  storyGroups.sort((a, b) => {
    if (String(a.userId) === String(currentUserId)) return -1;
    if (String(b.userId) === String(currentUserId)) return 1;
    return 0;
  });

  // Check karo user ne story dekhi hai ya nahi
  const isStorySeen = (story) => {
    return story.viewers?.some((viewer) => {
      const viewerId = viewer?._id || viewer;

      return String(viewerId) === String(currentUserId);
    });
  };

  // Logout
  const handleLogout = () => {
    logoutUser();
    navigate("/", { replace: true });
  };

  // Story open karna aur viewed API call
  const openStory = async (groupIndex, storyIndex = 0) => {
    const group = storyGroups[groupIndex];

    if (!group) return;

    setActiveStoryGroup(groupIndex);
    setActiveStoryIndex(storyIndex);

    const story = group.stories[storyIndex];

    if (!story || isStorySeen(story)) return;

    try {
      await API.put(`/stories/${story._id}/view`);

      // Local state mein viewer update karo
      setStories((previousStories) =>
        previousStories.map((item) =>
          item._id === story._id
            ? {
                ...item,
                viewers: [
                  ...(item.viewers || []),
                  currentUserId,
                ],
              }
            : item
        )
      );
    } catch (error) {
      console.log("Story view error:", error);
    }
  };

  // Next story
  const nextStory = async () => {
    const group = storyGroups[activeStoryGroup];

    if (!group) return;

    if (activeStoryIndex < group.stories.length - 1) {
      await openStory(activeStoryGroup, activeStoryIndex + 1);
    } else {
      closeStory();
    }
  };

  // Previous story
  const previousStory = async () => {
    if (activeStoryIndex > 0) {
      await openStory(activeStoryGroup, activeStoryIndex - 1);
    }
  };

  // Story viewer close
  const closeStory = () => {
    setActiveStoryGroup(null);
    setActiveStoryIndex(0);
  };

  // Check user ne post like ki hai ya nahi
  const isPostLiked = (post) => {
    return post.likes?.some((like) => {
      const likeId = like._id || like;

      return String(likeId) === String(currentUserId);
    });
  };

  // LIKE / UNLIKE API
  const handleLike = async (postId) => {
    try {
      const response = await API.put(`/posts/${postId}/like`);

      setPosts((previousPosts) =>
        previousPosts.map((post) =>
          post._id === postId
            ? {
                ...post,
                likes: response.data.isLiked
                  ? [...(post.likes || []), currentUserId]
                  : (post.likes || []).filter((like) => {
                      const likeId = like._id || like;
                      return String(likeId) !== String(currentUserId);
                    }),
              }
            : post
        )
      );
    } catch (error) {
      console.log("Like error:", error);
      alert(error.response?.data?.message || "Like failed");
    }
  };

  // GET COMMENTS API
  const handleOpenComments = async (postId) => {
    const isOpen = openComments[postId];

    setOpenComments((previous) => ({
      ...previous,
      [postId]: !isOpen,
    }));

    if (!isOpen) {
      try {
        const response = await API.get(`/posts/${postId}/comments`);

        setComments((previous) => ({
          ...previous,
          [postId]: response.data.comments || [],
        }));
      } catch (error) {
        console.log("Comments loading error:", error);
      }
    }
  };

  // ADD COMMENT API
  const handleAddComment = async (postId) => {
    const text = commentText[postId]?.trim();

    if (!text) {
      alert("Please write a comment");
      return;
    }

    try {
      const response = await API.post(`/posts/${postId}/comments`, {
        text,
      });

      setComments((previous) => ({
        ...previous,
        [postId]: response.data.comments || previous[postId] || [],
      }));

      setCommentText((previous) => ({
        ...previous,
        [postId]: "",
      }));
    } catch (error) {
      console.log("Add comment error:", error);
      alert(error.response?.data?.message || "Comment failed");
    }
  };

  // SHARE POST
  const handleShare = async (postId) => {
    try {
      const postLink = `${window.location.origin}/post/${postId}`;

      await navigator.clipboard.writeText(postLink);

      alert("Post link copied!");
    } catch (error) {
      console.log("Share error:", error);
      alert("Could not copy link");
    }
  };

  // DELETE POST API
  const handleDelete = async (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/posts/${postId}`);

      setPosts((previous) =>
        previous.filter((post) => post._id !== postId)
      );

      alert("Post deleted successfully!");
    } catch (error) {
      console.log("Delete error:", error);
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  // Edit form open
  const handleEditOpen = (post) => {
    setEditingPostId(post._id);
    setEditCaption(post.caption || "");
    setEditHashtags(post.hashtags?.join(", ") || "");
  };

  // UPDATE POST API
  const handleUpdatePost = async (postId) => {
    try {
      const hashtags = editHashtags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean);

      const response = await API.put(`/posts/${postId}`, {
        caption: editCaption,
        hashtags,
      });

      const updatedPost = response.data.post;

      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId
            ? {
                ...post,
                ...updatedPost,
                caption: updatedPost?.caption ?? editCaption,
                hashtags: updatedPost?.hashtags ?? hashtags,
              }
            : post
        )
      );

      setEditingPostId(null);

      alert("Post updated successfully!");
    } catch (error) {
      console.log("Update error:", error);
      alert(error.response?.data?.message || "Update failed");
    }
  };

  if (loading) {
    return <h2 className="loading">Loading...</h2>;
  }

  return (
    <div className="home-container">

      {/* NAVBAR */}
      <nav className="home-navbar">
        <h1>Instagram</h1>

        <div className="navbar-actions">
          <span>Welcome, {username}</span>

          <button
            className="profile-btn"
            onClick={() => navigate("/profile")}
          >
            <FaUser /> Profile
          </button>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </nav>

      {/* STORIES SECTION */}
      <section className="stories-section">

        <div className="stories-heading">
          <h3>Stories</h3>
        </div>

        <div className="stories-list">

          {/* Add Your Story */}
          <div className="story-item">

            <button
              className="add-story-circle"
              onClick={() => navigate("/create-story")}
              title="Add Story"
            >
              {user?.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="Your profile"
                />
              ) : (
                <FaUser />
              )}

              <span className="story-plus-icon">
                <FaPlus />
              </span>
            </button>

            <span>Your Story</span>
          </div>

          {/* Other Users Stories */}
          {storyGroups.map((group, groupIndex) => {
            const isOwnStory =
              String(group.userId) === String(currentUserId);

            const allSeen = group.stories.every(isStorySeen);

            return (
              <div className="story-item" key={group.userId}>

                <button
                  className={`story-circle ${
                    allSeen ? "story-seen" : "story-unseen"
                  }`}
                  onClick={() => openStory(groupIndex, 0)}
                >
                  {group.profilePicture ? (
                    <img
                      src={group.profilePicture}
                      alt={group.username}
                    />
                  ) : (
                    <FaUser />
                  )}
                </button>

                <span>
                  {isOwnStory ? "Your Story" : group.username}
                </span>

              </div>
            );
          })}

        </div>
      </section>

      {/* FEED */}
      <main className="feed-container">

        <h2>Explore Posts</h2>

        <Link to="/create-post" className="create-post-link">
          + Create New Post
        </Link>

        {posts.length === 0 ? (
          <p className="empty-posts">
            No posts available yet.
          </p>
        ) : (
          posts.map((post) => {

            const isOwnPost =
              String(post.author?._id || post.author) ===
              String(currentUserId);

            const liked = isPostLiked(post);

            return (
              <div className="post-card" key={post._id}>

                {/* POST HEADER */}
                <div className="post-header">

                  <strong>
                    {post.author?.username || "Unknown User"}
                  </strong>

                  {/* Three dots sirf apni post par */}
                  {isOwnPost && (
                    <div className="post-menu-container">

                      <button
                        className="three-dots-btn"
                        onClick={() =>
                          setOpenMenuPostId(
                            openMenuPostId === post._id
                              ? null
                              : post._id
                          )
                        }
                        title="Post options"
                      >
                        <FaEllipsisV />
                      </button>

                      {openMenuPostId === post._id && (
                        <div className="post-dropdown">

                          <button
                            onClick={() => {
                              handleEditOpen(post);
                              setOpenMenuPostId(null);
                            }}
                          >
                            <FaEdit /> Edit Post
                          </button>

                          <button
                            className="dropdown-delete"
                            onClick={() => {
                              setOpenMenuPostId(null);
                              handleDelete(post._id);
                            }}
                          >
                            <FaTrash /> Delete Post
                          </button>

                        </div>
                      )}

                    </div>
                  )}

                </div>

                {/* POST IMAGE */}
                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt="Post"
                    className="post-image"
                  />
                )}

                {/* POST CONTENT */}
                <div className="post-content">

                  {editingPostId === post._id ? (

                    <div className="edit-post-form">

                      <textarea
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        placeholder="Edit caption"
                      />

                      <input
                        value={editHashtags}
                        onChange={(e) => setEditHashtags(e.target.value)}
                        placeholder="Enter hashtags separated by commas"
                      />

                      <button onClick={() => handleUpdatePost(post._id)}>
                        Save Changes
                      </button>

                      <button onClick={() => setEditingPostId(null)}>
                        Cancel
                      </button>

                    </div>

                  ) : (

                    <>
                      <p>{post.caption}</p>

                      <p className="hashtags">
                        {post.hashtags?.map((tag, index) => (
                          <span key={index}>#{tag} </span>
                        ))}
                      </p>
                    </>

                  )}

                  {/* POST ACTION BUTTONS */}
                  <div className="post-actions">

                    <button
                      className={`like-btn ${liked ? "liked" : ""}`}
                      onClick={() => handleLike(post._id)}
                      title={liked ? "Unlike" : "Like"}
                    >
                      {liked ? <FaHeart /> : <FaRegHeart />}
                    </button>

                    <span className="likes-count">
                      {post.likes?.length || 0} Likes
                    </span>

                    <button
                      className="comment-btn"
                      onClick={() => handleOpenComments(post._id)}
                    >
                      <FaComment /> Comment
                    </button>

                    <button
                      className="share-btn"
                      onClick={() => handleShare(post._id)}
                    >
                      <FaShare /> Share
                    </button>

                  </div>

                  {/* COMMENTS SECTION */}
                  {openComments[post._id] && (
                    <div className="comments-section">

                      <h4>Comments</h4>

                      {(comments[post._id] || []).length === 0 ? (
                        <p>No comments yet.</p>
                      ) : (
                        comments[post._id].map((comment, index) => (
                          <div
                            className="single-comment"
                            key={comment._id || index}
                          >
                            <strong>
                              {comment.user?.username || "User"}
                            </strong>

                            <span>{comment.text}</span>
                          </div>
                        ))
                      )}

                      {/* ADD COMMENT */}
                      <div className="add-comment">

                        <input
                          type="text"
                          placeholder="Write a comment..."
                          value={commentText[post._id] || ""}
                          onChange={(e) =>
                            setCommentText((previous) => ({
                              ...previous,
                              [post._id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleAddComment(post._id);
                            }
                          }}
                        />

                        <button
                          onClick={() => handleAddComment(post._id)}
                          title="Post comment"
                        >
                          <FaPaperPlane />
                        </button>

                      </div>

                    </div>
                  )}

                </div>

              </div>
            );
          })
        )}

      </main>

      {/* STORY VIEWER */}
      {activeStoryGroup !== null &&
        storyGroups[activeStoryGroup] && (
          <div className="story-viewer-overlay">

            <button
              className="story-viewer-close"
              onClick={closeStory}
              title="Close story"
            >
              <FaTimes />
            </button>

            <div className="story-viewer-card">

              {/* Story progress indicators */}
              <div className="story-progress-list">
                {storyGroups[activeStoryGroup].stories.map((story, index) => (
                  <div
                    className="story-progress-track"
                    key={story._id}
                  >
                    <div
                      className={`story-progress-fill ${
                        index <= activeStoryIndex ? "active" : ""
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* Story Header */}
              <div className="story-viewer-header">

                <div className="story-viewer-user">

                  {storyGroups[activeStoryGroup].profilePicture ? (
                    <img
                      src={storyGroups[activeStoryGroup].profilePicture}
                      alt="Profile"
                    />
                  ) : (
                    <FaUser />
                  )}

                  <strong>
                    {storyGroups[activeStoryGroup].username}
                  </strong>

                </div>

                <button onClick={closeStory}>
                  <FaTimes />
                </button>

              </div>

              {/* Story Image */}
              <img
                className="story-viewer-image"
                src={
                  storyGroups[activeStoryGroup]
                    .stories[activeStoryIndex]?.imageUrl
                }
                alt="User Story"
              />

              {/* Previous and Next */}
              <button
                className="story-prev-btn"
                onClick={previousStory}
                disabled={activeStoryIndex === 0}
              >
                <FaChevronLeft />
              </button>

              <button
                className="story-next-btn"
                onClick={nextStory}
              >
                <FaChevronRight />
              </button>

            </div>
          </div>
        )}

    </div>
  );
}

export default Home;
