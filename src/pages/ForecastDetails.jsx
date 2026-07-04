import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import AIResults from "../components/AIResults";

export default function ForecastDetails() {
  const { state: data } = useLocation();
  const [tableData, setTableData] = useState([]);
  
  useEffect(() => {
    if (!data?.fileUrl) return;

    const readExcel = async () => {
      try {
        const response = await fetch(data.fileUrl);
        const arrayBuffer = await response.arrayBuffer();

        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        const json = XLSX.utils.sheet_to_json(sheet);
        setTableData(json);
      } catch (err) {
        console.error("Error reading Excel:", err);
      }
    };

    readExcel();
  }, [data]);

  if (!data) return <p style={{ color: "white" }}>No data found</p>;

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h1>Forecast Details</h1>

      <p><strong>File:</strong> {data.title}</p>
      <p><strong>Engineer:</strong> {data.engineer}</p>
      <p><strong>Date:</strong> {data.date}</p>
      <AIResults />
      

      <h2 style={{ marginTop: "30px" }}>Excel Preview</h2>

      {tableData.length === 0 ? (
        <p>Loading Excel...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{
            borderCollapse: "collapse",
            width: "100%",
            marginTop: "10px"
          }}>
            <thead>
              <tr>
                {Object.keys(tableData[0]).map((key) => (
                  <th key={key} style={{
                    border: "1px solid #444",
                    padding: "8px",
                    background: "#0f2a44"
                  }}>
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, i) => (
                <tr key={i}>
                  {Object.values(row).map((val, j) => (
                    <td key={j} style={{
                      border: "1px solid #444",
                      padding: "8px"
                    }}>
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}