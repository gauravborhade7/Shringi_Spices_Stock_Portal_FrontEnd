import React, { useEffect, useState } from "react";
import "./App.css";
import { useNavigate } from "react-router-dom";
import logo from "../assets/sp-lg.png";

export default function App() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [showPreorder, setShowPreorder] = useState(false);
  const [mobile, setMobile] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [checkedIndices, setCheckedIndices] = useState([]);

  const navigate = useNavigate();

  // Change this when deploying
  const BASE_URL = "http://stock.caprestaindia.com";

  const handleLoginClick = () => {
    navigate("/login");
  };

  useEffect(() => {
    setShowTable(false);
    setShowPreorder(false);
  }, []);

const searchProduct = async () => {
  const productName = searchTerm.trim();
  const location = selectedLocation.trim();

  if (!productName || !location) {
    alert("Please enter both product name and location.");
    return;
  }

  try {
    setIsLoading(true);

    const res = await fetch(`${BASE_URL}/api/products/search?productName=${encodeURIComponent(productName)}&location=${encodeURIComponent(location)}`);

    if (!res.ok) {
      throw new Error(`HTTP error! Status: ${res.status}`);
    }

    const text = await res.text();
    const data = text ? JSON.parse(text) : [];

    setProducts(data);
    setFilteredProducts(data);
    setShowTable(true);   // show table after successful search
    setShowPreorder(true); // if you also want preorder section visible
  } catch (error) {
    console.error("Error fetching products:", error);
    alert("Error fetching products. Please try again.");
    setShowTable(false);
    setShowPreorder(false);
    setFilteredProducts([]);
  } finally {
    setIsLoading(false);
  }
};


  const clearSearch = () => {
    setSearchTerm("");
    setSelectedLocation("");
    setShowTable(false);
    setShowPreorder(false);
    setProducts([]);
    setFilteredProducts([]);
    setCheckedIndices([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchProduct();
    }
  };


  const sendPreorderRequest = async () => {
    const checkboxes = document.querySelectorAll(".preorder-checkbox:checked");
    const selectedProducts = Array.from(checkboxes).map((cb) => {
      const index = parseInt(cb.getAttribute("data-product-index"));
      return filteredProducts[index];
    });

    if (!/^[6-9]\d{9}$/.test(mobile) || selectedProducts.length === 0) {
      alert("⚠️ Enter a valid 10-digit mobile number and select at least one product.");
      return;
    }

    const payload = {
  mobile: mobile,
  userEmail: `${mobile}@preorder.com`,
  products: selectedProducts.map((product) => ({
    productName: product.productName ?? "-",
    grounded_Whole: product.grounded_Whole ?? "-",
    location: product.location ?? "-",
    master_Pack: product.master_Pack ?? "-",
    perUnitWeight: product.perUnitWeight ?? "-",
    mrpPerUnit: product.mrpPerUnit ?? "-"
  })),
};


    try {
      const res = await fetch(`${BASE_URL}/api/email/send?mobile=${encodeURIComponent(mobile)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 404) {
        alert("Products not available!");
        return;
      }
      const responseText = await res.text();
      if (!res.ok) {
        throw new Error(responseText);
      }

      alert("✅ Preorder request sent successfully!");
    } catch (error) {
      console.error("❌ Error sending preorder:", error);
      alert("❌ Failed to send preorder. Check console for details.");
    }
  };


  return (
    <div className="container">
      <img src={logo} alt="Company Logo" className="Company-Logo" />
      <h1>SHRINGI SPICES PVT.LTD.</h1>
      <h3>( Ready Product Catalog )</h3>

      <div className="login-section">
        <button className="login-btn" onClick={handleLoginClick}>
          Login
        </button>
      </div>

      <div className="company-info">
        <p>
          <strong>CIN:</strong>{" "}
          <span>U46305MH2025PTC447964</span>
        </p>
        <p>
          <strong>GSTIN:</strong> <span>27ABQCS1928K1ZQ</span>
        </p>
        <p>
          <strong>FSSAI:</strong> <span>11523998001026</span>
        </p>
      </div>

      <div className="search-bar-row">
        <div className="search-bar-container">
          <i className="fas fa-search"></i>
          <input
            list="product-options"
            type="text"
            placeholder="Search Product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <i
            className="fas fa-times clear-input-icon"
            onClick={() => setSearchTerm("")}
          ></i>
          <datalist id="product-options">
            <option value="TURMERIC" />
            <option value="CHILLI" />
            <option value="CORIANDER" />
            <option value="CUMIN" />
          </datalist>
        </div>
      </div>

      <div className="search-location">
        <label htmlFor="search-location">
          📍 Select or Enter Location:
        </label>
        <input
          list="location-options"
          id="search-location"
          type="text"
          placeholder="Select or type location"
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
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

      <div className="button-row">
        <button type="submit" onClick={searchProduct}>
          Search
        </button>
        <button id="clear-btn" onClick={clearSearch}>
          Clear
        </button>
      </div>

      {isLoading && <p style={{ textAlign: "center" }}>Loading...</p>}

      {showTable && (
        <div className="table-wrapper">
          <table id="product-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Grounded/Whole</th>
                <th>Master Pack</th>
                <th>Per Unit Weight</th>
                <th>Location</th>
                <th>MRP Per Unit</th>
                <th>Packing Front</th>
                <th>Packing Back</th>
                <th>Pre-Order</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color:"red"}}>
                    Product Not Available
                  </td>
                </tr>
              )}
              {filteredProducts.map((p, index) => (
                <tr key={p.id || index}>
                  <td>{p.productName}</td>
                  <td>{p.grounded_Whole}</td>
                  <td>{p.master_Pack}</td>
                  <td>{p.perUnitWeight}</td>
                  <td>{p.location}</td>
                  <td className="red">₹{p.mrpPerUnit}</td>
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
                    <input
                      type="checkbox"
                      className="preorder-checkbox"
                      data-product-index={index}
                      checked={checkedIndices.includes(index)}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        setCheckedIndices((prev) => {
                          if (isChecked) return [...prev, index];
                          return prev.filter((i) => i !== index);
                        });
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showPreorder && (
        <div
          id="preorder-section"
          style={{
            display: "block",
            marginTop: "20px",
            textAlign: "center",
          }}
        >
          <h4>Proceed for Pre-Order Request</h4>
          <input
            type="text"
            id="user-mobile"
            placeholder="Enter your mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            style={{ padding: "8px", width: "250px" }}
          />
          <br />
          <br />
          <button
            className="send-request-btn"
            onClick={sendPreorderRequest}
          >
            Send Request
          </button>
        </div>
      )}

      {!showTable && (
        <div className="footer" id="footer-section">
          <h3>Thanks For Your Interest !</h3>
          <h4>
            For More Info Where We Can Help Your Business Join Our Free
            Consultation.
          </h4>
          <br />
          <p>
            <strong>Contact:</strong>{" "}
            <span className="contact-number">9867679750</span>
          </p>
          <p>
            <strong>Reach us at :</strong>
            <a
              href="mailto:shringispices@gmail.com"
              className="contact-email"
            >
              shringispices@gmail.com
            </a>
          </p>
          <strong className="follow">
            <a href="https://www.facebook.com/share/15jH3iS9m8/">
              <i className="fa-brands fa-square-facebook"></i> Capresta India
            </a>
          </strong>
          <br />
          <strong className="instagram">
            <a href="https://www.instagram.com/capresta.in?igsh=eTd1MXRvYXpkYXNj">
              <i className="fa-brands fa-square-instagram"></i> Capresta.in
            </a>
          </strong>
        </div>
      )}
    </div>
  );
}
