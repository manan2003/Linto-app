import React, { useState } from "react";
import { styled, useTheme } from "@mui/material/styles";
import { DASHBOARD_MENU } from "../config/dashboardMenu.jsx";
import {
  Box,
  Drawer,
  CssBaseline,
  AppBar as MuiAppBar,
  Toolbar,
  IconButton,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
} from "@mui/material";

import { useNavigate, useLocation } from "react-router-dom";

import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const drawerWidth = 240;

/* ---------- Styled ---------- */

const Main = styled("main", {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  // Default behavior (Desktop closed state)
  marginLeft: `-${drawerWidth}px`, 
  
  // FIX: Force margin to 0 on Mobile devices (removes the "Ghost Sidebar" gap)
  [theme.breakpoints.down("md")]: {
    marginLeft: 0,
    width: "100%",
    padding: theme.spacing(2), // Reduce padding on mobile for more space
  },

  ...(open && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: 0,
  }),
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ open }) => ({
  background: "#0f172a",
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: drawerWidth,
  }),
}));

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

/* ---------- Layout ---------- */

export default function DashboardLayout({
  title,
  role,
  children,
})  {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuItems = DASHBOARD_MENU[role] || []

  const drawerContent = (
    <>
      <DrawerHeader>
        <IconButton onClick={() => setOpen(false)} sx={{ color: "#fff" }}>
          {theme.direction === "ltr" ? (
            <ChevronLeftIcon />
          ) : (
            <ChevronRightIcon />
          )}
        </IconButton>
      </DrawerHeader>

      {/* LOGO SECTION */}
      <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
        <img
          src="/Pooja_Ele_Logo.png"  
          alt="Company Logo"
          style={{ 
            maxWidth: "100%", 
            height: "auto", 
            maxHeight: "60px" 
          }}
        />
      </Box>

      <Divider sx={{ borderColor: "#334155" }} />

      <List>
        {menuItems.map((item) => (
          <ListItem key={item.label} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => {
                if (item.onClick) {
                  item.onClick(navigate);   // ✅ THIS IS CRITICAL
                  setOpen(false);
                } else if (item.path) {
                  navigate(item.path);
                  setOpen(false);
                }
              }}
            >
              <ListItemIcon sx={{ color: "#cbd5f5" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </>
  );

  return (
    <Box sx={{ display: "flex", overflowX: "hidden" }}> 
      <CssBaseline />

      {/* AppBar */}
      <AppBar position="fixed" open={open && !isMobile}>
        <Toolbar>
          <IconButton
            onClick={() => setOpen(true)}
            edge="start"
            sx={{ mr: 2, color: "#fff" }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6">{title}</Typography>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Drawer
        variant={isMobile ? "temporary" : "persistent"}
        open={open}
        onClose={() => setOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            background: "#020617",
            color: "#e5e7eb",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main */}
      <Main open={open && !isMobile}>
        <DrawerHeader />
        {children}
      </Main>
    </Box>
  );
}