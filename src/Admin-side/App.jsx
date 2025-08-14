import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import logo from '../assets/sp-lg.png';

function App() {
  const [products, setProducts] = useState(() => JSON.parse(localStorage.getItem('products')) || []);
  const [visibleData, setVisibleData] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const formRef = useRef(null);
  const nameRef = useRef(null);
  const priceRef = useRef(null);
  const purchaseRateRef = useRef(null);
  const netWeightRef = useRef(null);
  const quantityRef = useRef(null);
  const locationRef = useRef(null); // Form location now input ref
  const lotRef = useRef(null);
  const brandRef = useRef(null);
  const searchRef = useRef(null);
  const locationSearchRef = useRef(null);
  const footerRef = useRef(null);

  const BASE_URL = "http://stock.caprestaindia.com";

  useEffect(() => {
    setShowTable(false);
    if (footerRef.current) footerRef.current.style.display = 'block';
  }, []);

  const resetForm = () => {
    formRef.current.reset();
    setEditProductId(null);
    setEditingProduct(null);
  };

//  const handleSubmit = async (e) => {
//   e.preventDefault();
  
//   const formData = new FormData();
//   formData.append("productName", nameRef.current.value.trim());
//   formData.append("Grounded_Whole", priceRef.current.value.trim());
//   formData.append("Master_Pack", netWeightRef.current.value.trim());
//   formData.append("PerUnitWeight", parseFloat(quantityRef.current.value) || 0);
//   formData.append("location", locationRef.current.value.trim());
//   formData.append("MrpPerUnit", parseFloat(purchaseRateRef.current.value) || 0);

//   const productImageInput = document.getElementById("productImage");
//   const labReportInput = document.getElementById("labReport");

//   if (productImageInput?.files.length > 0) {
//     formData.append("ViewPackageFront", productImageInput.files[0]);
//   }

//   if (labReportInput?.files.length > 0) {
//     formData.append("ViewPackageBack", labReportInput.files[0]);
//   }

//   try {
//     const url = editProductId
//       ? `${BASE_URL}/api/products/update/${editProductId}`
//       : `${BASE_URL}/api/products/add`;

//     const method = editProductId ? "PATCH" : "POST";

//     const response = await fetch(url, { method, body: formData });

//     if (!response.ok) {
//       const errorText = await response.text();
//       throw new Error(errorText || "Unknown error");
//     }

//     const savedProduct = await response.json();

//     const enriched = {
//       id: savedProduct.id,
//       productName: savedProduct.productName,
//       Grounded_Whole: savedProduct.Grounded_Whole,
//       Master_Pack: savedProduct.Master_Pack,
//       PerUnitWeight: savedProduct.PerUnitWeight,
//       location: savedProduct.location,
//       MrpPerUnit: savedProduct.MrpPerUnit,
//       viewPackageFront: savedProduct.viewPackageFront,
//       viewPackageBack: savedProduct.viewPackageBack
//     };

//     if (editProductId) {
//       setVisibleData((prev) => prev.map((p) => (p.id === editProductId ? enriched : p)));
//       alert("✅ Product updated successfully!");
//     } else {
//       setVisibleData((prev) => [...prev, enriched]);
//       alert("✅ Product added successfully!");
//     }

//     resetForm();
//     setShowTable(true);
//     if (footerRef.current) footerRef.current.style.display = "none";
//   } catch (error) {
//     console.error("Error:", error);
//     alert(`❌ Could not save product: ${error.message}`);
//   }
// };

const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("productName", nameRef.current.value.trim());
    formData.append("Grounded_Whole", priceRef.current.value.trim());
    formData.append("Master_Pack", netWeightRef.current.value.trim());
    formData.append("PerUnitWeight", quantityRef.current.value.trim());
    formData.append("location", locationRef.current.value.trim());
    formData.append("MrpPerUnit", parseFloat(purchaseRateRef.current.value) || 0);

    const productImageInput = document.getElementById("productImage");
    const labReportInput = document.getElementById("labReport");

    if (productImageInput?.files.length > 0) {
      formData.append("ViewPackageFront", productImageInput.files[0]);
    }
    if (labReportInput?.files.length > 0) {
      formData.append("ViewPackageBack", labReportInput.files[0]);
    }

    try {
      const url = editProductId
        ? `${BASE_URL}/api/products/update/${editProductId}`
        : `${BASE_URL}/api/products/add`;

      const method = editProductId ? "PATCH" : "POST";

      const response = await fetch(url, { method, body: formData });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Unknown error");
      }

      const savedProduct = await response.json();

      const enriched = {
        id: savedProduct.id,
        productName: savedProduct.productName,
        Grounded_Whole: savedProduct.Grounded_Whole,
        Master_Pack: savedProduct.Master_Pack,
        PerUnitWeight: savedProduct.PerUnitWeight,
        location: savedProduct.location,
        MrpPerUnit: savedProduct.MrpPerUnit,
        viewPackageFront: savedProduct.viewPackageFront,
        viewPackageBack: savedProduct.viewPackageBack
      };

      if (editProductId) {
        setVisibleData((prev) =>
          prev.map((p) => (p.id === editProductId ? enriched : p))
        );
        alert("✅ Product updated successfully!");
      } else {
        setVisibleData((prev) => [...prev, enriched]);
        alert("✅ Product added successfully!");
      }

      resetForm();
      // setShowTable(true);
      if (footerRef.current) footerRef.current.style.display = "none";
    } catch (error) {
      console.error("Error:", error);
      alert(`❌ Could not save product: ${error.message}`);
    }
  };

  const searchProduct = async () => {
  const productName = searchRef.current?.value.trim() || "";
  const location = locationSearchRef.current?.value.trim() || "";

  if (!productName || !location) {
    alert("Please enter both product name and location.");
    return;
  }

  try {
    const res = await fetch(
      `${BASE_URL}/api/products/search?productName=${encodeURIComponent(productName)}&location=${encodeURIComponent(location)}`
    );

    if (!res.ok) {
      throw new Error(`HTTP error! Status: ${res.status}`);
    }

    const data = await res.json();
    setVisibleData(data);  // table will now update
    setShowTable(true);    // show table after search
    if (footerRef.current) footerRef.current.style.display = "none"; // hide footer after results
  } catch (error) {
    console.error("Error fetching products:", error);
    alert("product not available.");
    setShowTable(false);
    setVisibleData([]);
  }
};

  const onEditProduct = (product) => {
    setEditProductId(product.id);
    setEditingProduct(product);

    if (!nameRef.current || !priceRef.current || !purchaseRateRef.current || !netWeightRef.current || !quantityRef.current || !locationRef.current) {
      console.error("Form elements not loaded yet.");
      return;
    }

    nameRef.current.value = product.name || "";
    priceRef.current.value = product.Grounded_Whole || "";
    purchaseRateRef.current.value = product.MrpPerUnit || "";
    netWeightRef.current.value = product.Master_Pack || "";
    quantityRef.current.value = product.PerUnitWeight || "";
    locationRef.current.value = product.location || "";

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const response = await fetch(`${BASE_URL}/api/products/delete/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        alert("✅ Product deleted successfully");
        setVisibleData(prev => prev.filter(p => p.id !== id));
        if (editProductId === id) resetForm();
      } else {
        alert("❌ Failed to delete product");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("❌ Server error");
    }
  };


  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchProduct();
    }
  };

  const clearTableOnly = () => {
    searchRef.current.value = '';
    setVisibleData([]);
    setShowTable(false);
    resetForm();
    if (locationSearchRef.current) locationSearchRef.current.value = "";
    if (footerRef.current) footerRef.current.style.display = 'block';
  };

  return (
    <div className="container">
      <img src={logo} className="companyLG" alt="logo" />
      <h1>SHRINGI SPICES PVT.LTD</h1>
      <h3>(Ready Stock Portal)</h3>

      <div className="company-info">
        <p><strong>CIN:</strong> <span>U46305MH2025PTC447964</span></p>
        <p><strong>GSTIN:</strong> <span>27ABQCS1928K1ZQ</span></p>
        <p><strong>FSSAI:</strong> <span>11523998001026</span></p>
      </div>

      {/* Search Section */}
      <div className="search-bar-row">
        <div className="search-input-icon-wrapper">
          <i className="fas fa-search"></i>
          <input
            list="product-options"
            type="text"
            id="search-input"
            placeholder="Search Product..."
            onKeyDown={handleKeyDown}
            ref={searchRef}
          />
        </div>
        <datalist id="product-options">
          <option value="TURMERIC" />
          <option value="CHILLI" />
          <option value="CORIANDER" />
          <option value="CUMIN" />
        </datalist>
        <button onClick={searchProduct} type="submit">Search</button>
      </div>

      {/* Search Location */}
      <div className="search-location">
        <label htmlFor="search-location">📍 Select or Enter Location:</label>
        <input
          list="location-options"
          id="search-location"
          type="text"
          placeholder="Select or type location"
          ref={locationSearchRef}
        />
        <datalist id="location-options">
          <option value="DELHI" />
          <option value="MUMBAI" />
          <option value="AHMEDABAD" />
          <option value="JAIPUR" />
          <option value="KOLKATA" />
          <option value="CHENNAI" />
        </datalist>
      </div>

      {/* Product Form */}
      <form id="product-form" ref={formRef} onSubmit={handleSubmit}>
        <input type="text" ref={nameRef} placeholder="Product Name" required />

        {/* Grounded/Whole */}
        <select ref={priceRef} defaultValue="" required>
          <option value="">Select</option>
          <option value="Grounded">Grounded</option>
          <option value="Whole">Whole</option>
        </select>

        <input type="text" ref={netWeightRef} placeholder="Master Pack" required />
        <input type="text" ref={quantityRef} placeholder="Per Unit Weight" min="1" required />

        {/* UPDATED form location */}
        <input
          list="location-options"
          type="text"
          placeholder="Select or type location"
          ref={locationRef}
          required
        />

        <input type="number" ref={purchaseRateRef} placeholder="MRP Per Unit" min="1" required />

        <label htmlFor="productImage">Add Packing Front :</label>
        <input type="file" id="productImage" accept="image/*" />

        <label htmlFor="labReport">Add Packing Back :</label>
        <input type="file" id="labReport" accept="image/*" />

        <button type="submit">{editProductId ? "Update Product" : "Add Product"}</button>
        {editProductId && (
          <button type="button" style={{ marginLeft: 8 }} onClick={resetForm}>Cancel</button>
        )}
      </form>

      <div className="clear-btn-wrapper">
        <button onClick={clearTableOnly} id="clear-btn">Clear</button>
      </div>

      {showTable && (
        <div className="table-wrapper">
          <table id="product-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Powder/Whole</th>
                <th>Master Pack</th>
                <th>Per Unit Weight</th>
                <th>Location</th>
                <th>MRP Per Unit</th>
                <th>Package Front</th>
                <th>Lab Report</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleData.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center" }}>No products found</td>
                </tr>
              ) : (
                visibleData.map((p, i) => (
                  <tr key={i}>
                    <td>{p.productName}</td>
                    <td>{p.grounded_Whole}</td>
                    <td>{p.master_Pack}</td>
                    <td>{p.perUnitWeight}</td>
                    <td>{p.location}</td>
                    <td>₹{p.mrpPerUnit}</td>
                    <td>
                      {p.viewPackageFront ? (
                      <a
                        href={`${BASE_URL}/api/products/file/${encodeURIComponent(
                          p.viewPackageFront
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View packing
                      </a>
                    ) : (
                      "No Image"
                    )}
                    </td>
                    <td>
                      {p.viewPackageBack ? (
                      <a
                        href={`${BASE_URL}/api/products/file/${encodeURIComponent(
                          p.viewPackageBack
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View packing
                      </a>
                    ) : (
                      "Not available"
                    )}
                    </td>
                    <td>
                      <button className='edit' onClick={() => onEditProduct(p)}>Edit</button>
                      <button className='delete' onClick={() => deleteProduct(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="footer" id="footer-section" ref={footerRef}>
        <h3>Thanks For Your Interest !</h3>
        <h4>For More Info Where We Can Help Your Business Join Our Free Consultation .</h4>
        <p>Contact : 9867679750</p>
        <a href="mailto:shringispices@gmail.com">Reach us at : shringispices@gmail.com</a>
        <strong><a href="https://www.facebook.com/share/15jH3iS9m8/"><i className="fa-brands fa-square-facebook"></i></a></strong>
        <strong><a href="https://www.instagram.com/capresta.in?igsh=eTd1MXRvYXpkYXNj"><i className="fa-brands fa-square-instagram"></i></a></strong>
      </div>
    </div>
  );
}

export default App;

