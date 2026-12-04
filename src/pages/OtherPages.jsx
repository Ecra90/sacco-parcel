import { useLocation } from "react-router-dom";

const OtherPages = () => {
  const location = useLocation();

  const pageName = location.pathname
    .split("/")
    .filter(Boolean)
    .pop()
    .replaceAll("-", " ");

  return (
    <div className="dashboard-content">
      <h2 style={{ textTransform: "capitalize" }}>
        {pageName}
      </h2>
      <p>Manage your {pageName} here.</p>
    </div>
  );
};

export default OtherPages;
