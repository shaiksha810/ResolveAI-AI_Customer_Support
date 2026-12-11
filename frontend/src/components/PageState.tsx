import {
    AlertCircle,
    Inbox,
    RefreshCw
} from "lucide-react";


type PageStateProps =
    | {
        type: "loading";
        variant?: "cards" | "table";
    }
    | {
        type: "error";
        message: string;
        onRetry?: () => void;
    }
    | {
        type: "empty";
        title: string;
        description?: string;
    };


export default function PageState(props: PageStateProps) {

    if (props.type === "loading") {

        const isCards = props.variant === "cards";

        return (

            <div role="status">

                <span className="sr-only">
                    Loading content...
                </span>

                <div
                    aria-hidden="true"
                    className={`motion-safe:animate-pulse ${
                        isCards
                            ? "grid sm:grid-cols-2 xl:grid-cols-3 gap-4"
                            : "bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                    }`}
                >

                    {Array.from({
                        length: isCards ? 3 : 6
                    }).map((_, index) => (

                        <div
                            key={index}
                            className={
                                isCards
                                    ? "bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                                    : "flex items-center gap-4 py-3 border-b border-slate-100"
                            }
                        >

                            <div className="w-10 h-10 bg-slate-200 rounded-lg shrink-0" />

                            <div className="flex-1 space-y-3">

                                <div className="h-4 w-2/3 bg-slate-200 rounded" />

                                <div className="h-3 w-1/2 bg-slate-100 rounded" />

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        );

    }


    if (props.type === "error") {

        return (

            <div
                role="alert"
                className="bg-white border border-red-100 rounded-xl p-8 text-center"
            >

                <AlertCircle
                    size={36}
                    className="mx-auto text-red-500"
                />

                <h2 className="font-semibold mt-4">
                    Something went wrong
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                    {props.message}
                </p>

                {props.onRetry && (

                    <button
                        type="button"
                        onClick={props.onRetry}
                        className="inline-flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-lg mt-5"
                    >
                        <RefreshCw size={16} />
                        Try again
                    </button>

                )}

            </div>

        );

    }


    return (

        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

            <Inbox
                size={42}
                className="mx-auto text-slate-300"
            />

            <h2 className="font-semibold mt-4">
                {props.title}
            </h2>

            {props.description && (

                <p className="text-sm text-slate-500 mt-2">
                    {props.description}
                </p>

            )}

        </div>

    );

}