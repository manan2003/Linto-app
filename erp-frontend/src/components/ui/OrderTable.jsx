import * as React from "react";
import { useNavigate } from "react-router-dom";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

import { TableVirtuoso } from "react-virtuoso";

/* ---------- Columns ---------- */
const columns = [
  { width: 120, label: "Order No", dataKey: "order_number" },
  { width: 120, label: "Date", dataKey: "date" },
  { width: 80, label: "Items", dataKey: "items" },
  { width: 120, label: "Total (₹)", dataKey: "total", numeric: true },
  { width: 120, label: "Status", dataKey: "status" },
];

/* ---------- Virtuoso Components ---------- */
const VirtuosoTableComponents = {
  Scroller: React.forwardRef((props, ref) => (
    <TableContainer component={Paper} {...props} ref={ref} />
  )),
  Table: (props) => (
    <Table
      {...props}
      sx={{ borderCollapse: "separate", tableLayout: "fixed" }}
    />
  ),
  TableHead: React.forwardRef((props, ref) => (
    <TableHead {...props} ref={ref} />
  )),
  TableRow,
  TableBody: React.forwardRef((props, ref) => (
    <TableBody {...props} ref={ref} />
  )),
};

/* ---------- Header ---------- */
function fixedHeaderContent() {
  return (
    <TableRow>
      {columns.map((column) => (
        <TableCell
          key={column.dataKey}
          variant="head"
          align={column.numeric ? "right" : "left"}
          sx={{
            backgroundColor: "#020617",
            color: "#e5e7eb",
            fontWeight: 600,
          }}
          style={{ width: column.width }}
        >
          {column.label}
        </TableCell>
      ))}
    </TableRow>
  );
}

/* ---------- Main Component ---------- */
export default function OrderTable({ rows = [], role = "retailer" }) {
  const navigate = useNavigate();

  const rowContent = (_index, row) => (
    <>
      {columns.map((column) => (
        <TableCell
          key={column.dataKey}
          align={column.numeric ? "right" : "left"}
        >
          {row[column.dataKey]}
        </TableCell>
      ))}
    </>
  );

  return (
    <Paper sx={{ height: 500, width: "100%" }}>
      <TableVirtuoso
        data={rows}
        components={{
          ...VirtuosoTableComponents,
          TableRow: (props) => (
            <TableRow
              {...props}
              hover
              sx={{
                cursor: "pointer",
                "&:hover": { backgroundColor: "#f1f5f9" },
              }}
              onClick={() =>
                navigate(`/${role}/orders/${props.item.id}`)
              }
            />
          ),
        }}
        fixedHeaderContent={fixedHeaderContent}
        itemContent={rowContent}
      />
    </Paper>
  );
}
