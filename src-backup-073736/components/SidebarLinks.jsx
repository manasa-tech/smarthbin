import { NavLink } from "react-router-dom";

const links = [
  ["/", "Dashboard"],
  ["/simulator", "City Simulator"],
  ["/classifier", "AI Waste Classifier"],
  ["/optimizer", "Route Optimizer"],
  ["/overflow", "Overflow Prediction"],
  ["/reports", "Citizen Reports"],
  ["/history", "Reports History"],
];

export default function SidebarLinks() {
  return links.map(([to, label]) => (
    <NavLink
      key={to}
      to={to}
      end={to === "/"}
      className={({ isActive }) => (isActive ? "menu-item active" : "menu-item")}
    >
      {label}
    </NavLink>
  ));
}
