import { useOutletContext } from "react-router";

import {
    Building2,
    ShieldCheck,
    User
} from "lucide-react";

import { useAppSelector } from "../app/hooks";

import type {
    Organization
} from "../types/organization.types";


export default function DashboardPage() {

    const organization =
        useOutletContext<Organization>();

    const user = useAppSelector(
        state => state.auth.user
    );


    return (

        <div>

            <h1 className="text-3xl font-bold">
                Welcome, {user?.name}
            </h1>

            <p className="text-slate-500 mt-2">
                Manage your customer support workspace.
            </p>


            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-8">

                <div className="bg-white border border-slate-200 rounded-xl p-6">

                    <Building2 className="text-brand-600" size={25} />

                    <p className="text-slate-500 text-sm mt-4">
                        Organization
                    </p>

                    <h2 className="font-semibold text-xl mt-1">
                        {organization.name}
                    </h2>

                </div>


                <div className="bg-white border border-slate-200 rounded-xl p-6">

                    <ShieldCheck className="text-green-600" size={25} />

                    <p className="text-slate-500 text-sm mt-4">
                        Membership role
                    </p>

                    <h2 className="font-semibold text-xl mt-1">
                        {organization.role}
                    </h2>

                </div>


                <div className="bg-white border border-slate-200 rounded-xl p-6">

                    <User className="text-brand-600" size={25} />

                    <p className="text-slate-500 text-sm mt-4">
                        Your account
                    </p>

                    <h2 className="font-semibold text-xl mt-1">
                        {user?.name}
                    </h2>

                </div>

            </div>

        </div>

    );

}