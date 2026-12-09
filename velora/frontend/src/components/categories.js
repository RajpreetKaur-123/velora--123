import React, { useContext, useEffect, useState } from "react";
import { DashboardHeader } from "./dashboardheader";
import "./categories.css";
import { UserContext } from "./context";
import { useNavigate } from "react-router-dom";

const useImagePreview = (image) => {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!image || typeof image === "string") {
      setPreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  return previewUrl;
};

export const Category = () => {
  const [categoryImage, setCategoryImage] = useState(null);
  const [CategoryName, setCategoryName] = useState("")
  const [BrandName, setBrandName] = useState("")
  const [BrandImage, setBrandImage] = useState("")
  const [CategoryId, setCategoryId] = useState("")
  const [categories, setcategories] = useState([])
  const categoryImagePreview = useImagePreview(categoryImage);
  const brandImagePreview = useImagePreview(BrandImage);
  const {utype}=useContext(UserContext)
  const navigate=useNavigate()

  useEffect(() => {
    fetch("http://localhost:9000/api/getcategory")
      .then((res) => res.json())
      .then((data) => {
        setcategories(data.categorydata);
      });
  }, []);

  const AddCategory = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("pic", categoryImage);
    formData.append("CategoryName", CategoryName);
    const result = await fetch("http://localhost:9000/api/addcategory", {
      method: "post",
      body: formData
    })
    if (result.ok) {
      const res = await result.json()
      if (res.statuscode === 1) {
        alert("added")
      }
      else {
        alert("not added")
      }
    }
  }

  const AddBrand = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("BrandName", BrandName);
    formData.append("BrandImage", BrandImage);
    formData.append("CategoryId", CategoryId);

    const result = await fetch("http://localhost:9000/api/addcategorybrand", {
      method: "post",
      body: formData
    });

    const res = await result.json();

    if (res.statuscode === 1) {
      alert("Brand Added Successfully");
    } else {
      alert("Brand Not Added");
    }
  };

  return (
    <>
    {
      utype==="Admin"?<main className="category-management-page">
   

      <div className="category-management-content">
        <header className="category-management-heading">
          <div>
            <p className="category-management-eyebrow">VELORA / ADMINISTRATION</p>
            <h1>Category Management</h1>
            <p>Organize and manage your Velora product categories.</p>
          </div>
          <div className="category-management-count" aria-label={`${categories.length} categories`}>
            <span className="category-management-count-icon" aria-hidden="true">
              <i className="fa-solid fa-layer-group" />
            </span>
            <span>
              <strong>{categories.length}</strong>
              <small>{categories.length === 1 ? "category" : "categories"}</small>
            </span>
          </div>
        </header>

        <div className="category-management-layout">
          <div className="category-management-form-stack">
            <section className="category-management-card" aria-labelledby="add-category-heading">
              <div className="category-management-card-heading">
                <span className="category-management-card-icon" aria-hidden="true">
                  <i className="fa-solid fa-layer-group" />
                </span>
                <div>
                  <h2 id="add-category-heading">Add New Category</h2>
                  <p>Create a category for your store.</p>
                </div>
              </div>

              <form onSubmit={AddCategory}>
                <label htmlFor="category-name">Category Name</label>
                <input
                  id="category-name"
                  type="text"
                  placeholder="e.g. Footwear"
                  onChange={(e) => setCategoryName(e.target.value)}
                  required
                />

                <label htmlFor="category-image">Category Image</label>
                <input
                  id="category-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCategoryImage(e.target.files[0])}
                />

                {categoryImagePreview && (
                  <div className="category-management-image-preview">
                    <img
                      src={categoryImagePreview}
                      alt="Selected category preview"
                    />
                    <span>Image preview</span>
                  </div>
                )}

                <button type="submit">
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                  Add Category
                </button>
              </form>
            </section>

            <section className="category-management-card" aria-labelledby="add-brand-heading">
              <div className="category-management-card-heading">
                <span className="category-management-card-icon is-brand" aria-hidden="true">
                  <i className="fa-solid fa-tag" />
                </span>
                <div>
                  <h2 id="add-brand-heading">Add New Brand</h2>
                  <p>Add brand information to a category.</p>
                </div>
              </div>

              <form onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="brand-category">Select Category</label>
                <select
                  id="brand-category"
                  value={CategoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  <option value="">Choose a category</option>
                  {categories.map((item) => (
                    <option value={item._id} key={item._id}>
                      {item.CategoryName}
                    </option>
                  ))}
                </select>

                <label htmlFor="brand-name">Brand Name</label>
                <input
                  id="brand-name"
                  type="text"
                  placeholder="Enter brand name"
                  required
                  onChange={(e) => setBrandName(e.target.value)}
                />

                <label htmlFor="brand-image">Brand Image</label>
                <input
                  id="brand-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setBrandImage(e.target.files[0])}
                />

                {brandImagePreview && (
                  <div className="category-management-image-preview">
                    <img src={brandImagePreview} alt="Brand Preview" />
                    <span>Image preview</span>
                  </div>
                )}

                <button onClick={AddBrand}>
                  <i className="fa-solid fa-plus" aria-hidden="true" />
                  Add Brand
                </button>
              </form>
            </section>
          </div>

          <section className="category-management-list" aria-labelledby="all-categories-heading">
            <div className="category-management-list-heading">
              <div>
                <p className="category-management-eyebrow">YOUR CATALOGUE</p>
                <h2 id="all-categories-heading">All Categories</h2>
              </div>
              <span>{categories.length} total</span>
            </div>

            {categories.length > 0 ? (
              <div className="category-management-list-grid">
                {categories.map((item) => (
                  <article className="category-management-item" key={item._id}>
                    <div className="category-management-item-image">
                      {item.CategoryImage ? (
                        <img
                          src={`/uploads/${item.CategoryImage}`}
                          alt={item.CategoryName}
                          loading="lazy"
                        />
                      ) : (
                        <span aria-hidden="true">
                          <i className="fa-regular fa-image" />
                        </span>
                      )}
                    </div>
                    <div className="category-management-item-copy">
                      <h3>{item.CategoryName}</h3>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="category-management-empty">
                <span aria-hidden="true">
                  <i className="fa-regular fa-folder-open" />
                </span>
                <h3>No categories yet</h3>
                <p>Categories you add will appear here.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>:navigate("/")
    }
    </>
  );
};

export default Category;
