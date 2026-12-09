import React, { useState, useEffect,useContext } from "react";
import { DashboardHeader } from "./dashboardheader";
import "./addproduct.css";
import { UserContext } from "./context";
import { useNavigate } from "react-router-dom";

const useProductImagePreview = (image) => {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  return previewUrl;
};

export const AddProduct = () => {
  const [productName, setProductName] = useState("");
  const [description, setProductDescription] = useState("");
  const [category, setCategory] = useState("");
  const [categorybrand, setCategorybrand] = useState("");
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState(null);
  const imagePreview = useProductImagePreview(image);
  const { uid,utype } = useContext(UserContext);
  const Navigate=useNavigate()

  const selectedCategory = categories.find((item) => item._id === category);
  const selectedBrand = brands.find((item) => item._id === categorybrand);

  const add = async (e) => {
    e.preventDefault();
    const formdata = new FormData();
    formdata.append("ProductName", productName);
    formdata.append("ProductDescription", description);
    formdata.append("Category", category);
    formdata.append("categorybrand", categorybrand);
    formdata.append("Price", price);
    formdata.append("SalePrice", discountPrice);
    formdata.append("StockQuantity", stock);
    if (image) {
      formdata.append("ProductImage", image);
    }

    try {
      const response = await fetch("http://localhost:9000/api/addproduct", {
        method: "post",
        body: formdata,
      });
      const data = await response.json();

      if (!response.ok || data.statuscode !== 1) {
        throw new Error(data.message || "Unable to add product.");
      }

      alert("product added");
    } catch (error) {
      console.error("Failed to add product:", error);
      alert("Unable to add product. Please try again.");
    }
  }

  useEffect(() => {
    fetch("http://localhost:9000/api/getcategory")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categorydata);
      });
  }, []);

  useEffect(() => {
    fetch("http://localhost:9000/api/getcategorybrand")
      .then((res) => res.json())
      .then((data) => {
        setBrands(data.branddata);
      });
  }, []);

  return (
   <>
   {
    utype==="Admin"? <main className="velora-add-product-page">
      
      <div className="velora-add-product-content">
        <header className="velora-add-product-heading">
          <div>
            <p className="velora-product-eyebrow">VELORA / PRODUCT CATALOG</p>
            <h1>Add New Product</h1>
            <p>Add and manage products in your Velora store.</p>
          </div>
          <span className="velora-product-heading-mark" aria-hidden="true">
            <i className="fa-solid fa-box-open" />
          </span>
        </header>

        <form className="velora-add-product-layout" onSubmit={add}>
          <div className="velora-product-main">
            <section className="velora-product-card" aria-labelledby="product-information-heading">
              <div className="velora-product-section-heading">
                <span className="velora-product-section-icon" aria-hidden="true">
                  <i className="fa-regular fa-rectangle-list" />
                </span>
                <div>
                  <p className="velora-product-section-kicker">01 / DETAILS</p>
                  <h2 id="product-information-heading">Product Information</h2>
                  <p>Enter the essential details customers need to know.</p>
                </div>
              </div>

              <div className="velora-product-fields">
                <div className="velora-product-field">
                  <label htmlFor="productName">Product Name *</label>
                  <input
                    id="productName"
                    type="text"
                    placeholder="e.g. Elegant Leather Handbag"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>

                <div className="velora-product-field">
                  <label htmlFor="description">Product Description *</label>
                  <textarea
                    id="description"
                    placeholder="Describe your product..."
                    value={description}
                    onChange={(e) => setProductDescription(e.target.value)}
                    rows="4"
                    required
                  />
                </div>

                <div className="velora-product-field-row">
                  <div className="velora-product-field">
                    <label htmlFor="category">Category *</label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setCategorybrand("");
                      }}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((item) => (
                        <option value={item._id} key={item._id}>
                          {item.CategoryName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="velora-product-field">
                    <label htmlFor="brand">Category Brand</label>
                    <select
                      id="brand"
                      value={categorybrand}
                      onChange={(e) => setCategorybrand(e.target.value)}
                    >
                      <option value="">Select Brand</option>
                      {brands
                        .filter((item) =>
                          item.CategoryId === categories.find(
                            (cat) => cat._id === category
                          )?._id
                        )
                        .map((item) => (
                          <option value={item._id} key={item._id}>
                            {item.BrandName}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>
            </section>

            <section className="velora-product-card" aria-labelledby="pricing-inventory-heading">
              <div className="velora-product-section-heading">
                <span className="velora-product-section-icon is-pricing" aria-hidden="true">
                  <i className="fa-solid fa-indian-rupee-sign" />
                </span>
                <div>
                  <p className="velora-product-section-kicker">02 / COMMERCE</p>
                  <h2 id="pricing-inventory-heading">Pricing &amp; Inventory</h2>
                  <p>Set your product price and available stock.</p>
                </div>
              </div>

              <div className="velora-product-field-row is-three-columns">
                <div className="velora-product-field">
                  <label htmlFor="price">Price (₹) *</label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="velora-product-field">
                  <label htmlFor="discountPrice">Sale Price (₹)</label>
                  <input
                    id="discountPrice"
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                  />
                </div>

                <div className="velora-product-field">
                  <label htmlFor="stock">Stock Quantity *</label>
                  <input
                    id="stock"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
              </div>
            </section>

            <div className="velora-product-form-actions">
              <button type="submit" className="velora-product-submit">
                <i className="fa-solid fa-plus" aria-hidden="true" />
                Add Product
              </button>
            </div>
          </div>

          <aside className="velora-product-side">
            <section className="velora-product-card velora-product-image-card" aria-labelledby="product-image-heading">
              <div className="velora-product-section-heading">
                <span className="velora-product-section-icon is-image" aria-hidden="true">
                  <i className="fa-regular fa-image" />
                </span>
                <div>
                  <p className="velora-product-section-kicker">03 / VISUALS</p>
                  <h2 id="product-image-heading">Product Image</h2>
                  <p>Upload a JPG or PNG image.</p>
                </div>
              </div>

              <input
                id="productImage"
                className="velora-product-upload-input"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
              <label className="velora-product-upload-area" htmlFor="productImage">
                <span className="velora-product-upload-icon" aria-hidden="true">
                  <i className="fa-solid fa-arrow-up-from-bracket" />
                </span>
                <strong>{image ? "Choose a different image" : "Click to upload image"}</strong>
                <span>{image ? image.name : "Choose an image from your computer"}</span>
                <small>JPG or PNG</small>
              </label>

              {imagePreview && (
                <div className="velora-product-upload-preview">
                  <img
                    src={imagePreview}
                    alt={productName ? `Preview of ${productName}` : "Selected product preview"}
                  />
                </div>
              )}
            </section>

            <section className="velora-product-card velora-product-preview-card" aria-labelledby="product-preview-heading">
              <div className="velora-product-preview-heading">
                <div>
                  <p className="velora-product-section-kicker">LIVE PREVIEW</p>
                  <h2 id="product-preview-heading">Your Listing</h2>
                </div>
                <span aria-hidden="true"><i className="fa-regular fa-eye" /></span>
              </div>

              <div className="velora-product-preview-image">
                {imagePreview ? (
                  <img src={imagePreview} alt="Product Preview" />
                ) : (
                  <span aria-hidden="true">
                    <i className="fa-regular fa-image" />
                  </span>
                )}
              </div>

              <div className="velora-product-preview-details">
                <span className="velora-product-preview-category">
                  {selectedCategory?.CategoryName || "Product Category"}
                </span>
                <h3>{productName || "Your Product Name"}</h3>
                <p>{description || "Your product description will appear here."}</p>

                <div className="velora-product-preview-price">
                  <strong>₹{discountPrice || price || "0"}</strong>
                  {discountPrice && price &&
                    Number(discountPrice) < Number(price) && (
                      <del>₹{price}</del>
                    )}
                </div>

                <div className="velora-product-preview-meta">
                  <span>Stock: {stock === "" ? "Not set" : stock}</span>
                  {selectedBrand && <span>{selectedBrand.BrandName}</span>}
                </div>
              </div>
            </section>
          </aside>
        </form>
      </div>
    </main>:Navigate("/")
   }
   </>
  );
};

export default AddProduct;
