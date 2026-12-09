
import React from "react";
import Category from "./categories";


export const DashboardHeader = () => {
    return (
        <div className="dashboard-header">

            <div className="header-left">
                <i className="fa-solid fa-bars"></i>

                <div className="header-search">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input type="text" placeholder="Search anything..." />
                </div>
            </div>

            <div className="header-right">
                 <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/addproduct" onClick={addproduct}>
                              Contact
                            </NavLink>
                             <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/category" onClick={Category}>
                                          Contact
                                        </NavLink>
                

                <div className="admin-profile">
                    <div className="admin-circle">A</div>
                    <span>Admin</span>
                    
                    <i className="fa-solid fa-chevron-down"></i>
                </div>
            </div>

        </div>
    );
};
