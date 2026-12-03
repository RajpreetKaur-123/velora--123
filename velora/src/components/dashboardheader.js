
import React from "react";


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
                <i className="fa-regular fa-bell"></i>

                <div className="admin-profile">
                    <div className="admin-circle">A</div>
                    <span>Admin</span>
                    <i className="fa-solid fa-chevron-down"></i>
                </div>
            </div>

        </div>
    );
};
