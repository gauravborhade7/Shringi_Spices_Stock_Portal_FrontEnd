import React, { useEffect, useState } from "react";
import "./App.css";
import logo from "../assets/Company-Logo.png";
import bg from "../assets/turmeric.jpg";

export default function App() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [showPreorder, setShowPreorder] = useState(false);
  const [mobile, setMobile] = useState("");
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [visibleImageIndex, setVisibleImageIndex] = useState(null);


  useEffect(() => {
    setShowTable(false);
    setShowPreorder(false);
  }, []);

const fetchImages = async (name, location) => {
  const response = await fetch(`http://localhost:8080/api/products/images/${encodeURIComponent(name)}/${encodeURIComponent(location)}`);
  if (!response.ok) return [];
  const base64List = await response.json();
  return base64List.map(b64 => `data:image/png;base64,${b64}`);
};


  const fetchPDF = async (name, location) => {
    const response = await fetch(`http://localhost:8080/api/products/${name}/${location}/labreports`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  };



const searchProduct = async () => {
  const term = searchTerm.trim();
  const location = selectedLocation.trim();

  if (!term || !location) {
    alert("⚠️ Please enter both product name and location.");
    return;
  }

  const apiUrl = `http://localhost:8080/api/products/details/${encodeURIComponent(term)}/${encodeURIComponent(location)}`;

  try {
    setIsLoading(true);
    const response = await fetch(apiUrl);
    if (response.status === 404) {
      alert("Products not available!");
      return;
    }

    const data = await response.json();

const enriched = data.map(p => ({
  name: p.productName,
  brand: p.brandName,
  quantity: p.stockQuantity,
  netWeight: p.netWeightPerBag,
  location: p.location,
  lot: p.lotNo,
  price: p.ratePerKgExCold,
  imageUrl: p.image ? `data:image/png;base64,${p.image}` : null,
pdfUrl: p.labReport ? `data:application/pdf;base64,${p.labReport}` : null
}));



    setProducts(enriched);
    setFilteredProducts(enriched);
    setShowTable(true);
    setShowPreorder(true);
  } catch (error) {
    console.error("Error fetching products:", error);
    alert("Failed to fetch products!");
  } finally {
    setIsLoading(false);
  }
};



  const clearSearch = () => {
    setSearchTerm("");
    setSelectedLocation("");
    setShowTable(false);
    setShowPreorder(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchProduct();
    }
  };

function openImageInNewTab(base64DataUrl) {
  try {
    const parts = base64DataUrl.split(',');
    const mimeType = parts[0].match(/:(.*?);/)[1];
    const byteString = atob(parts[1]);
    const byteNumbers = new Array(byteString.length);

    for (let i = 0; i < byteString.length; i++) {
      byteNumbers[i] = byteString.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);

    window.open(blobUrl, '_blank');
  } catch (err) {
    console.error("Error opening image:", err);
    alert("Could not open image");
  }
}


function openPdfInNewTab(base64PdfDataUrl) {
  try {
    if (!base64PdfDataUrl || !base64PdfDataUrl.includes(',')) {
      alert("Invalid or missing PDF data.");
      return;
    }

    const parts = base64PdfDataUrl.split(',');
    const header = parts[0];
    const base64Data = parts[1];

    const match = header.match(/:(.*?);/);
    if (!match || !match[1]) {
      alert("Invalid PDF MIME type.");
      return;
    }

    const mimeType = match[1];
    const byteString = atob(base64Data);
    const byteNumbers = new Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      byteNumbers[i] = byteString.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);

    window.open(blobUrl, '_blank');
  } catch (err) {
    console.error("Error opening PDF:", err);
    alert("Could not open lab report");
  }
}




  const sendPreorderRequest = () => {
    const checkboxes = document.querySelectorAll(".preorder-checkbox:checked");
    const selectedProducts = Array.from(checkboxes).map((cb) => {
      const index = parseInt(cb.getAttribute("data-product-index"));
      return filteredProducts[index];
    });

    if (!/^[6-9]\d{9}$/.test(mobile) || selectedProducts.length === 0) {
      alert("⚠️ Enter a valid 10-digit mobile number and select at least one product.");
      return;
    }

    const messageBody = selectedProducts
      .map((p) => `• ${p.name} - ${p.location} - ${p.quantity} Bags`)
      .join("%0D%0A");

    const mailtoLink = `mailto:borhadegaurav0@gmail.com?subject=Preorder Request&body=Mobile: ${mobile}%0D%0AProducts:%0D%0A${messageBody}`;
    window.location.href = mailtoLink;
  };

  const toggleLoginForm = () => setShowLoginForm(!showLoginForm);
  const toggleFormType = () => setIsSignup(!isSignup);

  const handleLoginSignup = () => {
    if (!email || !password || (isSignup && !fullName)) {
      alert("Please fill all fields.");
      return;
    }
    alert(`${isSignup ? "Sign Up" : "Login"} successful (Mock Functionality)`);
    setShowLoginForm(false);
  };

  return (
    <div className="container">
      <img src={logo} alt="Company Logo" className="Company-Logo" />
      <h1>CAPRESTA INDIA PVT.LTD.</h1>
      <h3>(Ready Stock Portal)</h3>

      <div className="login-section">
        <button className="login-btn" onClick={toggleLoginForm}>
          {showLoginForm ? "Close" : "Login"}
        </button>
        {showLoginForm && (
          <div className="login-form-box">
            <h3>{isSignup ? "Sign Up" : "Login"}</h3>
            {isSignup && (
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="submit-btn" onClick={handleLoginSignup}>
              {isSignup ? "Sign Up" : "Login"}
            </button>
            <p className="switch-link" onClick={toggleFormType}>
              {isSignup ? "Already have an account? Login" : "New user? Sign Up"}
            </p>
          </div>
        )}
      </div>

      <div className="company-info">
        <p><strong>CIN:</strong> <span>U51909MH2020PTC352852</span></p>
        <p><strong>GSTIN:</strong> <span>27AAJCC2191E12R</span></p>
        <p><strong>FSSAI:</strong> <span>11523998001026</span></p>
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
          <i className="fas fa-times clear-input-icon" onClick={() => setSearchTerm("")}></i>
          <datalist id="product-options">
            <option value="TURMERIC" />
            <option value="CHILLI" />
            <option value="CORIANDER" />
            <option value="RAISINS" />
          </datalist>
        </div>
      </div>

      <div className="search-location">
        <label htmlFor="search-location">📍 Select Location:</label>
        <select
          id="search-location"
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
        >
          <option value="" disabled>Select Location</option>
          <option>Mumbai</option>
          <option>Delhi</option>
          <option>Bangalore</option>
          <option>Hyderabad</option>
          <option>Pune</option>
        </select>
      </div>

      <div className="button-row">
        <button type="submit" onClick={searchProduct}>Search</button>
        <button id="clear-btn" onClick={clearSearch}>Clear</button>
      </div>

      {isLoading && <p style={{ textAlign: "center" }}>Loading...</p>}

      {showTable && (
        <div className="table-wrapper">
          <table id="product-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Trade Mark</th>
                <th>Quantity (Available-Bags)</th>
                <th>Net Weight (Per Bag)</th>
                <th>Location</th>
                <th>Lot No</th>
                <th>Rate-Per Kg (Ex-Cold)</th>
                <th>View Product</th>
                <th>Lab Report</th>
                <th>Pre-Order</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p, index) => (
                <tr key={index}>
                  <td>{p.name}</td>
                  <td>{p.brand ?? "-"}</td>
                  <td>{p.quantity ?? "-"}</td>
                  <td>{p.netWeight ?? "-"} kg</td>
                  <td>{p.location ?? "-"}</td>
                  <td>{p.lot ?? "-"}</td>
                  <td className="pr">₹{p.price ?? "-"}</td>
<td>
  {p.imageUrl ? (
    <a href="#" onClick={(e) => { e.preventDefault(); openImageInNewTab(p.imageUrl); }}>
      View Product
    </a>
  ) : (
    "No Image"
  )}
</td>


<td>
  {p.pdfUrl ? (
    <a href="#" onClick={(e) => { e.preventDefault(); openPdfInNewTab(p.pdfUrl); }}>
      View Product
    </a>
  ) : (
    "No Report"
  )}
</td>
                  <td><input type="checkbox" className="preorder-checkbox" data-product-index={index} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showPreorder && (
        <div id="preorder-section" style={{ display: "block", marginTop: "20px", textAlign: "center" }}>
          <h4>Proceed for Pre-Order Request</h4>
          <input
            type="text"
            id="user-mobile"
            placeholder="Enter your mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            style={{ padding: "8px", width: "250px" }}
          />
          <br /><br />
          <button className="send-request-btn" onClick={sendPreorderRequest}>Send Request</button>
        </div>
      )}

      {!showTable && (
        <div className="footer" id="footer-section">
          <h3>Thanks For Your Interest !</h3>
          <h4>For More Info Where We Can Help Your Business Join Our Free Consultation.</h4><br />
          <p><strong>Contact:</strong> <span className="contact-number">08793712082</span></p>
          <p><strong>Reach us at :</strong> <a href="mailto:capresta@yahoo.com" className="contact-email">capresta@yahoo.com</a></p>
          <strong className="follow"><a href="https://www.facebook.com/share/15jH3iS9m8/"><i className="fa-brands fa-square-facebook"></i> Capresta India</a></strong> <br />
          <strong className="instagram"><a href="https://www.instagram.com/capresta.in?igsh=eTd1MXRvYXpkYXNj"><i className="fa-brands fa-square-instagram"></i> Capresta.in</a></strong>
        </div>
      )}
    </div>
  );
}




Reset & Base
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* body {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a, #1e293b);
  padding: 40px 20px; 
  overflow: hidden;
  background-image: url(turmeric.png);
} */
body {
  min-height: 100vh;
  padding: 40px 20px;
  overflow: hidden;
  position: relative;
  z-index: 0;
  background: url('../assets/turmeric.jpg') no-repeat center center fixed;
  background-size: cover;
}

body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  height: 100%;
  width: 100%;
  z-index: -1;
  background: rgba(15, 23, 42, 0.3);
  /* Dark overlay */
  backdrop-filter: blur(4px);
  /* Soft blur */
}

.Company-Logo {
  height: 90px;
  width: auto;
  /* margin-top: 50px; */
  position: absolute;
  top: 31px;
  right: 1030px;
}

/* Container */
.container {
  max-width: 1600px;
  margin: auto;
  background: white;
  border-radius: 20px;
  padding: 50px 60px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  animation: fadeIn 1s ease-in-out;
  position: relative;
  margin-top: 100px;
}

.company-info {
  margin: 10px auto;
  text-align: center;
  font-family: 'Poppins', sans-serif;
  color: #1e293b;
  /* background: rgba(243, 244, 246, 0.7); */
  padding: 10px 20px;
  border-radius: 12px;
  /* box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05); */
  max-width: 600px;
}

.company-info p {
  font-size: 16px;
  font-weight: 500;
  margin: 6px 0;
}

.company-info strong {
  color: #4f46e5;
}

.company-info span {
  color: #111827;
  font-weight: 600;
}


@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Headings */
h1 {
  font-size: 40px;
  font-weight: 800;
  text-align: center;
  margin-bottom: 10px;
  color: #1e1e1e;
  margin-right: -54px;
}

h3 {
  text-align: center;
  /* margin-bottom: 30px; */
  color: #4b5563;
}

/* Search Bar */
/* 🔄 Updated Search Bar Row */
.search-bar-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 25px;
}

/* 🎨 Updated Search Bar Container */
.search-bar-container {
  position: relative;
  width: 100%;
  max-width: 739px;
  background: white;
  border: 2px solid #6366f1;
  border-radius: 10px;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  display: flex;
  align-items: center;
  transition: 0.3s ease;
}

.search-bar-container:focus-within {
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.3);
}

.search-bar-container .fa-search {
  position: absolute;
  left: 16px;
  color: #9ca3af;
  font-size: 16px;
}

.search-bar-container input {
  width: 100%;
  padding: 14px 40px 14px 42px;
  font-size: 16px;
  border: none;
  outline: none;
  background: transparent;
  border-radius: 10px;
}

.clear-input-icon {
  position: absolute;
  right: 16px;
  color: #9ca3af;
  font-size: 16px;
  cursor: pointer;
  display: none;
}

.search-bar-container input:not(:placeholder-shown)~.clear-input-icon {
  display: block;
}


/* Search Location */
.search-location {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.search-location label {
  font-weight: bold;
  margin-bottom: 8px;
  margin-right: 45px;
  font-size: 16px;
  color: #222;
}

.search-location select {
  padding: 12px 16px;
  border-radius: 10px;
  border: 2px solid #6366f1;
  font-size: 16px;
  max-width: 414px;
  width: 100%;
  background: #f9fafb;
  color: #333;
  transition: 0.3s ease;
}

.search-location select:focus {
  border-color: #4f46e5;
  outline: none;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
}

/* 🔍 Search icon styling */
.search-input-icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 788px;
}

.search-input-icon-wrapper i {
  position: absolute;
  left: 15px;
  color: #9ca3af;
  font-size: 16px;
  z-index: 2;
}

.search-input-icon-wrapper input {
  padding-left: 40px;
}

/* 🚀 Button Row (Search + Clear) */
.button-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 20px;
  margin-bottom: 40px;
}

.button-row button {
  padding: 12px 24px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s ease;
}

/* Search Button */
.button-row button[type="submit"] {
  background: linear-gradient(to right, #6366f1, #8b5cf6);
  border: none;
  color: white;
}

.button-row button[type="submit"]:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
}

/* Clear Button */
#clear-btn {
  background: #6b7280;
  border: none;
  color: white;
}

#clear-btn:hover {
  background: #4b5563;
  transform: scale(1.05);
}

/* 🧾 Table Styles */
.table-wrapper {
  max-height: 400px;
  overflow-y: auto;
  overflow-x: hidden;
  margin-bottom: 40px;
  border-radius: 12px;
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  animation: fadeIn 0.6s ease-in-out;
}

.table-wrapper::-webkit-scrollbar {
  width: 8px;
}

.table-wrapper::-webkit-scrollbar-thumb {
  background: #a5b4fc;
  border-radius: 10px;
}

.table-wrapper::-webkit-scrollbar-thumb:hover {
  background: #6366f1;
}

table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 15px;
  animation: fadeIn 0.8s ease-in-out;
  margin-bottom: 40px;
  width: 1440px;
  margin-left: 15px;
}

.sample-color {
  background: #facc15;
  color: #000;
  border-radius: 3px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  color: white;
  transition: 0.2s ease;
  height: 41px;
  width: 100px;

}

.sample-color:hover {
  background: #eab308;
}


thead {
  background: #6366f1;
  color: #fff;
}

thead th {
  position: sticky;
  top: 0;
  background: #6366f1;
  z-index: 1;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

th,
td {
  padding: 16px;
  text-align: left;
  font-size: 16px;
}

td {
  background: #fff;
  border-radius: 12px;
  color: #333;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease;
}

tr:hover td {
  transform: scale(1.01);
  background-color: #f0f4ff;
}

.no-result-row td {
  background: #ffe4e6;
  border-radius: 12px;
  color: #dc2626;
  text-align: center;
  font-weight: bold;
  padding: 20px;
  font-size: 16px;
}

/* Preorder styling */
#preorder-section {
  display: none;
  margin-top: 30px;
  text-align: center;
  padding: 20px;
  /* background: linear-gradient(145deg, #f3f4f6, #ffffff); */
  border-radius: 12px;
  /* box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1); */
  animation: slideInFade 0.8s ease forwards;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
  transition: all 0.3s ease;
}

#preorder-section h4 {
  font-size: 22px;
  font-weight: bold;
  color: #111827;
  margin-bottom: 16px;
  font-family: 'Poppins', sans-serif;
}

#preorder-section input[type="text"] {
  padding: 10px;
  width: 280px;
  font-size: 16px;
  border: 2px solid #6366f1;
  border-radius: 8px;
  outline: none;
  transition: 0.3s ease;
}

#preorder-section input[type="text"]:focus {
  border-color: #2563eb;
  box-shadow: 0 0 8px rgba(37, 99, 235, 0.3);
}

#preorder-section button {
  padding: 10px 24px;
  background-color: #2563eb;
  color: white;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  margin-top: 12px;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;

  /* Optional Gradient for Preorder Send Button */
  background: linear-gradient(to right, #6366f1, #8b5cf6);
  /* match search */
}

.preorder-checkbox {
  margin-left: 25px;
  width: 20px;
  height: 20px;
  transform: scale(1.3);
  /* ✅ This makes the checkbox bigger */
  cursor: pointer;
}



#preorder-section button:hover {
  background-color: #1d4ed8;
  transform: translateY(-2px);
}

/* 🔁 Animation */
@keyframes slideInFade {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }

  100% {
    opacity: 1;
    transform: translateY(0);
  }
}



/* Actions */
.actions {
  display: flex;
  gap: 10px;
}

.actions button {
  padding: 10px 14px;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  color: white;
  transition: 0.2s ease;
}

.edit {
  background: #facc15;
  color: #000;
}

.edit:hover {
  background: #eab308;
}

.delete {
  background: #ef4444;
}

.delete:hover {
  background: #dc2626;
}

.lab-btn {
  display: inline-block;
  padding: 8px 12px;
  background: #10b981;
  color: white;
  font-weight: 600;
  border-radius: 8px;
  text-decoration: none;
  transition: 0.3s ease;
}

.lab-btn:hover {
  background: #059669;
  transform: scale(1.05);
}

.no-report {
  color: #9ca3af;
  font-weight: bold;
}


/* 🌟 Boss-Killer Footer Styling */
.footer {
  text-align: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, #1e3a8a, #3b82f6);
  color: white;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(59, 130, 246, 0.3);
  animation: fadeIn 1.5s ease;
  position: relative;
  overflow: hidden;
  margin-top: auto;
}

.footer::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.15), transparent 70%);
  animation: shimmer 5s linear infinite;
  z-index: 0;
}

.footer h3 {
  font-size: 28px;
  font-weight: 900;
  text-transform: uppercase;
  font-family: 'Poppins', sans-serif;
  background: linear-gradient(to right, #ffffff, #d1d5db);
  color: transparent;
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: glow 1.5s ease-in-out infinite alternate;
}

.footer h4 {
  font-size: 18px;
  font-weight: 500;
  color: yellow;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
  animation: fadeIn 2s ease;
  font-family: 'Poppins', sans-serif;
  position: relative;
  z-index: 1;
  margin-top: 10px;
}

.footer a {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  text-decoration: none;
  display: inline-block;
  margin-top: 12px;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.footer a:hover {
  color: #bae6fd;
  text-shadow: 0 0 5px #38bdf8;
}

.contact-box {
  margin-top: 20px;
  font-size: 16px;
  color: #f1f5f9;
  font-family: 'Poppins', sans-serif;
  line-height: 1.8;
}

.contact-number {
  font-weight: 600;
  color: #ffffff;
  /* background: rgba(255, 255, 255, 0.1); */
  padding: 4px 10px;
  border-radius: 8px;
}

.contact-email {
  font-weight: 600;
  color: #ffffff;
  text-decoration: none;
  /* background: rgba(255, 255, 255, 0.1); */
  padding: 4px 10px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.contact-email:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #bae6fd;
}

/* Animations */
@keyframes glow {
  0% {
    text-shadow: 0 0 5px #fff, 0 0 10px #93c5fd, 0 0 15px #60a5fa;
  }

  100% {
    text-shadow: 0 0 10px #fff, 0 0 20px #3b82f6, 0 0 30px #2563eb;
  }
}

@keyframes shimmer {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .container {
    padding: 30px 25px;
  }

  .login-btn {
    display: none !important;
  }

  .search-bar-row {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .search-input-icon-wrapper,
  .search-bar-row input {
    width: 100%;
  }

  .search-location {
    align-items: stretch;
    width: 100%;
  }

  .button-row {
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .button-row button {
    width: 100%;
  }

  .table-wrapper {
    max-height: 300px;
    overflow-x: auto;
  }

  table,
  thead,
  tbody,
  th,
  td,
  tr {
    font-size: 14px;
  }

  td {
    white-space: nowrap;
  }
}
 
/* mobile responsive == */

/* 🔥 Improved Mobile View for Footer + Table */
/* 🌐 Responsive Mobile Styling for Capresta Portal */

 @media (max-width: 480px) {
  body {
    margin: 0;
    padding: 0;
    background-color: #fff;
    overflow-x: hidden;
  }
  

  .container {
    margin: 0 auto;
    padding: 16px 12px;
    border-radius: 20px;
    box-shadow: 0 0 8px rgba(0,0,0,0.1);
    width: 94%;
  }

  h1 {
    font-size: 22px;
    text-align: center;
    line-height: 1.3;
  }

  h2, h3, h4 {
    font-size: 14px;
    text-align: center;
    margin: 6px 0;
  }

  input[type="text"],
  select {
    width: 100%;
    font-size: 15px;
    padding: 10px;
    border-radius: 10px;
    margin-bottom: 12px;
    box-shadow: 0 0 3px rgba(0,0,0,0.1);
  }

  .search-bar-container,
  .search-location {
    width: 100%;
  }

  button {
    width: 100%;
    font-size: 16px;
    margin-bottom: 10px;
    border-radius: 10px;
    padding: 10px;
  }

  .footer {
    margin-top: 20px;
    padding: 20px 10px;
    background: linear-gradient(to right, #1e3c72, #2a5298);
    color: white;
    text-align: center;
    border-radius: 20px;
    font-size: 13px;
  }

  .footer h3 {
    font-size: 16px;
  }

  .footer p {
    font-size: 13px;
    margin: 6px 0;
  }

  .footer a,
  .footer span {
    font-size: 13px;
    color: #fff;
  }

  .preorder-checkbox {
    transform: scale(1.2);
    margin-right: 8px;
  }

  .login-section {
    top: 5px;
    right: 5px;
    font-size: 14px;
  }
}


/* Pre-oredr section  */



#preorder-section {
  margin-top: 30px;
  text-align: center;
  padding: 20px;
  border-radius: 12px;
  animation: slideInFade 0.8s ease forwards;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
  transition: all 0.3s ease;
}

/* ===================== */
/* 🔐 LOGIN/SIGNUP FORM  */
/* ===================== */

.login-section {
  position: absolute;
  top: 30px;
  right: 30px;
  text-align: right;
  z-index: 999;
}

.login-btn {
  padding: 8px 16px;
  background-color: #2563eb;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.login-form-box {
  margin-top: 12px;
  background-color: #fff;
  padding: 20px;
  width: 260px;
  border-radius: 10px;
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.1);
}

.login-form-box h3 {
  margin-bottom: 10px;
  color: #1f2937;
  font-size: 18px;
}

.login-form-box input {
  width: 100%;
  padding: 10px;
  margin: 6px 0;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
}

.submit-btn {
  width: 100%;
  padding: 10px;
  background-color: #2563eb;
  color: white;
  border: none;
  border-radius: 6px;
  margin-top: 10px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s;
}

.submit-btn:hover {
  background-color: #1e40af;
}

.switch-link {
  margin-top: 10px;
  font-size: 14px;
  color: #2563eb;
  text-align: center;
  cursor: pointer;
  text-decoration: underline;
}

/* ===================== pre-order section================== */


/* 🔥 Premium Gradient Glow Pre-Order Section */
#preorder-section {
  display: block;
  margin-top: 40px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  padding: 35px 30px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 204, 255, 0.05));
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 50px rgba(255, 165, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  text-align: center;
  animation: fadePop 0.9s ease;
}

/* Heading */
#preorder-section h4 {
  font-size: 24px;
  font-weight: 800;
  color: #3f0071;
  margin-bottom: 20px;
  font-family: 'Poppins', sans-serif;
}

/* Input */
#preorder-section input[type="text"] {
  width: 100%;
  padding: 14px;
  font-size: 16px;
  border: 2px solid rgba(128, 0, 255, 0.3);
  border-radius: 10px;
  outline: none;
  margin-bottom: 20px;
  background: rgba(255, 255, 255, 0.6);
  color: #222;
  transition: all 0.3s ease;
}

#preorder-section input[type="text"]::placeholder {
  color: #666;
}

#preorder-section input[type="text"]:focus {
  border-color: #6a0dad;
  box-shadow: 0 0 10px rgba(128, 0, 255, 0.3);
}

/* 🚀 Button */
#preorder-section button {
  padding: 12px 28px;
  background: linear-gradient(to right, #ff416c, #ff4b2b);
  color: white;
  font-weight: bold;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 5px 15px rgba(255, 65, 108, 0.3);
  transition: 0.3s ease all;
}

#preorder-section button:hover {
  background: linear-gradient(to right, #ff4b2b, #ff416c);
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(255, 65, 108, 0.5);
}

/* ✨ Animation */
@keyframes fadePop {
  0% {
    opacity: 0;
    transform: scale(0.95) translateY(20px);
  }

  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.pr{
  color: red;
}

