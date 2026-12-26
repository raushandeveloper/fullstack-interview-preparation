import {createBrowserRouter, Link, useRouteError} from "react-router"
import Register from "./features/auth/pages/Register.jsx"
import Login from "./features/auth/pages/Login.jsx"
import Protected from "./features/auth/components/Protected.jsx"
import Home from "./features/interview/pages/Home.jsx"
import Interview from "./features/interview/pages/interview.jsx"

const NotFound = () => (
    <main>
        <div className="form-container">
            <h1>Page not found</h1>
            <p>The page you are looking for doesn't exist.</p>
            <Link to="/login">Go to login</Link>
        </div>
    </main>
)

const RouteError = () => {
    useRouteError()

    return (
        <main>
            <div className="form-container">
                <h1>Something went wrong</h1>
                <p>We couldn't load this page. Please try again.</p>
                <Link to="/login">Go to login</Link>
            </div>
        </main>
    )
}

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Protected><Home /></Protected>,
        errorElement: <RouteError />,
    },
    {
        path: "/register",
        element: <Register />,
        errorElement: <RouteError />,
    },
    {
        path: "/login",
        element: <Login />,
        errorElement: <RouteError />,
    },
    {
        path: "*",
        element: <NotFound />,
    },
    {
        path:"/interview/:interviewId",
        element:<Protected><Interview /></Protected>
    }
])