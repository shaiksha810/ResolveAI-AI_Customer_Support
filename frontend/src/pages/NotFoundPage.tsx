import { Link } from "react-router";


export default function NotFoundPage() {

    return (

        <div className="flex flex-col items-center justify-center py-32 px-6 text-center">

            <h1 className="text-7xl font-bold text-brand-600">
                404
            </h1>

            <h2 className="mt-4 text-2xl font-semibold">
                Page not found
            </h2>

            <p className="mt-2 text-slate-500">
                The page you are looking for does not exist.
            </p>

            <Link
                to="/"
                className="mt-6 bg-brand-600 text-white px-5 py-3 rounded-lg"
            >
                Back to Home
            </Link>

        </div>

    );

}