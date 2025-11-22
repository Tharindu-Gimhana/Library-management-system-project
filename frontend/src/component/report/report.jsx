import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { FaFilePdf, FaFileExcel, FaPrint } from "react-icons/fa";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "./report.css";

const reports = [
  "Book Inventory", "Borrowed Books", "Member Report",
  "Staff Report", "Borrowed & Returned Counts"
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28DFF"];

function Reports() {
  const [selectedReport, setSelectedReport] = useState("Book Inventory");
  const [data, setData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [barData, setBarData] = useState([]);
  const [monthFilter, setMonthFilter] = useState("");

  useEffect(() => {
    let endpoint = {
      "Borrowed Books": `/borrowed${monthFilter ? `?month=${monthFilter}` : ""}`,
      "Member Report": "/members",
      "Staff Report": "/staff",
      "Book Inventory": "/books",
      "Borrowed & Returned Counts": "/borrowed-returned-counts"
    }[selectedReport];

    if (endpoint) {
      axios.get(`http://localhost:8081${endpoint}`)
        .then(res => {
          setData(res.data);
          if (selectedReport === "Book Inventory") {
            setPieData(processPieData(res.data));
          } else if (selectedReport === "Borrowed & Returned Counts") {
            setBarData(processBarData(res.data));
          }
        })
        .catch(error => console.error("Error fetching data:", error));
    }
  }, [selectedReport, monthFilter]);

  const processPieData = (books) => {
    const categoryCount = books.reduce((acc, book) => {
      acc[book.category_id] = (acc[book.category_id] || 0) + 1;
      return acc;
    }, {});
    return Object.keys(categoryCount).map((key) => ({
      category_id: key,
      count: categoryCount[key]
    }));
  };

  const processBarData = (counts) => 
    counts.map(item => ({
      month: new Date(0, item.month - 1).toLocaleString("default", { month: "long" }),
      borrowed: item.borrowed_count,
      returned: item.returned_count
    }));

  const exportToExcel = useCallback(() => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, selectedReport);
    XLSX.writeFile(workbook, `${selectedReport}.xlsx`);
  }, [data, selectedReport]);

  const exportToPDF = useCallback(() => {
    const doc = new jsPDF();
    doc.text(`${selectedReport} Report`, 14, 10);
    if (data.length) {
      const tableColumn = Object.keys(data[0]);
      const tableRows = data.map(row => Object.values(row));
      doc.autoTable({ head: [tableColumn], body: tableRows, startY: 20 });
    }
    doc.save(`${selectedReport}.pdf`);
  }, [data, selectedReport]);

  return (
    <div className="container">
      <header className="header">
        <h1>📚 Library Management System Reports</h1>
      </header>

      <div className="tabs">
        {reports.map((report) => (
          <div
            key={report}
            className={`tab ${selectedReport === report ? "active" : ""}`}
            onClick={() => setSelectedReport(report)}
          >
            {report}
          </div>
        ))}
      </div>

      {selectedReport === "Borrowed Books" && (
        <div className="filters">
          <select onChange={(e) => setMonthFilter(e.target.value)} value={monthFilter}>
            <option value="">All Months</option>
            {[...Array(12).keys()].map(i => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>
        </div>
      )}


      {selectedReport === "Borrowed & Returned Counts" && barData.length > 0 && (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="borrowed" fill="#8884d8" />
            <Bar dataKey="returned" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      )}

      <table className="report-table">
        <thead>
          <tr>
            {data.length > 0 && Object.keys(data[0]).map(key => <th key={key}>{key.toUpperCase()}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index}>
              {Object.values(row).map((value, i) => <td key={i}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="export-buttons">
        <button className="export-btn pdf" onClick={exportToPDF}>
          <FaFilePdf /> Export PDF
        </button>
        <button className="export-btn excel" onClick={exportToExcel}>
          <FaFileExcel /> Export Excel
        </button>
        <button className="export-btn print" onClick={() => window.print()}>
          <FaPrint /> Print Report
        </button>
      </div>
    </div>
  );
}

export default Reports;