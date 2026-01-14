import { NavLink } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { Link } from "react-router-dom";

export const Navbar = () => {

    const {loginWithRedirect, isAuthenticated, logout, user, isLoading, error} = useAuth0();
    console.log("ESTADO AUTH0:", { isAuthenticated, isLoading, user, error });
    if (isLoading) {
        return (
            <nav className='navbar navbar-expand-lg navbar-dark main-color py-3'>
                 <div className='container-fluid'>
                    <span className='navbar-brand'>Loading...</span>
                 </div>
            </nav>
        );
    }

    return (
        <nav className='navbar navbar-expand-lg navbar-dark main-color py-3'>
            <div className='container-fluid'>
                <span className='navbar-brand'>luv 2 read</span>
                <button className='navbar-toggler' type='button'
                    data-bs-toggle='collapse' data-bs-target='#navbarNavDropdown'
                    aria-controls='navbarNavDropdown' aria-expanded='false'
                    aria-label="Toggle Navigation"
                >
                    <span className='navbar-toggler-icon'></span>
                </button>
                <div className='collapse navbar-collapse' id='navbarNavDropdown'>
                    <ul className='navbar-nav'>
                        <li className='nav-item'>
                            <NavLink className='nav-link' to="/home">Home</NavLink>
                        </li>
                        <li className='nav-item'>
                            <NavLink className='nav-link' to="/search">Search Books</NavLink>
                        </li>
                        {isAuthenticated && (
                            <li className="nav-item">
                                <NavLink className='nav-link' to="/shelf">Shelf</NavLink>
                            </li>
                        )}
                    </ul>
                    <ul className='navbar-nav ms-auto'>
                        {!isAuthenticated? (
                            <li className="nav-item m-1">
                                <button className="btn btn-outline-light"
                                onClick={() => loginWithRedirect()}>
                                    Sign in
                                </button>
                            </li>
                        ) :
                        (
                            <li className="nav-item m-1">
                                <button className="btn btn-outline-light"
                                onClick={() => logout({logoutParams: {returnTo: window.location.origin}})}>
                                    Logout
                                </button>
                            </li>
                        )
                    }
                    </ul>
                </div>
            </div>
        </nav>
    );
}