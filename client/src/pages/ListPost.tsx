import axios from "axios";
import React, { useEffect, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Table from "react-bootstrap/Table";
import { API_BASE_URL } from "../apis";

interface Post {
  id: number;
  title: string;
  image: string;
  date: string;
  status: boolean;
  content: string;
}

export default function ListPost() {
  const [show, setShow] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    image: "",
    content: "",
  });
  const [editPost, setEditPost] = useState<Post | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>(""); // thêm state lọc

  const handleClose = () => {
    setShow(false);
    setEditPost(null);
    setFormData({ title: "", image: "", content: "" });
  };
  const handleShow = () => setShow(true);

  async function getAllPost() {
    try {
      const response = await axios.get(API_BASE_URL);
      setPosts([...response.data]);
    } catch (error) {
      console.log("err", error);
    }
  }

  async function handleAddPost() {
    try {
      const postData = {
        ...formData,
        date:
          new Date().getDate().toString().padStart(2, "0") +
          "/" +
          (new Date().getMonth() + 1).toString().padStart(2, "0") +
          "/" +
          new Date().getFullYear().toString(),
        status: true,
      };
      await axios.post(API_BASE_URL, postData);
      await getAllPost();
      handleClose();
    } catch (error) {
      console.log("err", error);
    }
  }

  async function handleEditPost() {
    if (!editPost) return;
    try {
      const updatedData = {
        ...formData,
        date: editPost.date,
        status: editPost.status,
      };
      await axios.put(`${API_BASE_URL}/${editPost.id}`, updatedData);
      await getAllPost();
      handleClose();
    } catch (error) {
      console.log("err", error);
    }
  }

  async function handleDeletePost(id: number) {
    try {
      if (window.confirm("Bạn có chắc muốn xóa ?")) {
        await axios.delete(`${API_BASE_URL}/${id}`);
        await getAllPost();
      }
    } catch (error) {
      console.log("err", error);
    }
  }

  async function handleToggleStatus(post: Post) {
    try {
      const updatedData = { ...post, status: !post.status };
      await axios.put(`${API_BASE_URL}/${post.id}`, updatedData);
      await getAllPost();
    } catch (error) {
      console.log("err", error);
    }
  }

  useEffect(() => {
    getAllPost();
  }, []);

  // lọc bài viết theo trạng thái
  const filteredPosts = posts.filter((post) => {
    if (filterStatus === "") return true;
    if (filterStatus === "true") return post.status === true;
    if (filterStatus === "false") return post.status === false;
    return true;
  });

  return (
    <div>
      <h1>Danh sách các bài viết</h1>
      <input type="text" placeholder="nhập từ khóa tìm kiếm" />
      <select
        value={filterStatus}
        onChange={(e) => setFilterStatus(e.target.value)}
      >
        <option value="">Lọc bài viết</option>
        <option value="true">Đã xuất bản</option>
        <option value="false">Chưa xuất bản</option>
      </select>

      <Button
        variant="primary"
        onClick={() => {
          setEditPost(null);
          setFormData({ title: "", image: "", content: "" });
          handleShow();
        }}
      >
        Thêm mới bài viết
      </Button>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editPost ? "Chỉnh sửa bài viết" : "Thêm mới bài viết"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tên bài viết</Form.Label>
              <Form.Control
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Hình ảnh</Form.Label>
              <Form.Control
                type="text"
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung bài viết</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() =>
              setFormData({ title: "", image: "", content: "" })
            }
          >
            Làm mới
          </Button>
          <Button
            variant="primary"
            onClick={editPost ? handleEditPost : handleAddPost}
          >
            {editPost ? "Cập nhật" : "Xuất bản"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>STT</th>
            <th>Tiêu đề</th>
            <th>Hình ảnh</th>
            <th>Ngày viết</th>
            <th>Trạng thái</th>
            <th>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {filteredPosts.map((post: Post, index: number) => (
            <tr key={post.id}>
              <td>{index + 1}</td>
              <td>{post.title}</td>
              <td>{post.image}</td>
              <td>{post.date}</td>
              <td>{post.status ? "Đã xuất bản" : "Chưa xuất bản"}</td>
              <td>
                <Button
                  variant={post.status ? "warning" : "success"}
                  className="me-2"
                  onClick={() => handleToggleStatus(post)}
                >
                  {post.status ? "Chặn" : "Mở chặn"}
                </Button>
                <Button
                  variant="secondary"
                  className="me-2"
                  onClick={() => {
                    setEditPost(post);
                    setFormData({
                      title: post.title,
                      image: post.image,
                      content: post.content,
                    });
                    handleShow();
                  }}
                >
                  Sửa
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDeletePost(post.id)}
                >
                  Xóa
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
