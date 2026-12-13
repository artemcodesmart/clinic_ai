
function LogoutButton() {
    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user_role");

        window.location.href = "/login";
    };

    return (
        <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-[#E1E9EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#123D35] transition hover:border-[#123D35] hover:bg-[#123D35] hover:text-white"
        >
            Logout
        </button>
    );
}

export default LogoutButton;
