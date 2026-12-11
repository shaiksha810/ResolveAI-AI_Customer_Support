import {
    Ticket,
    Bot,
    BookOpen,
    ArrowRight
} from "lucide-react";


const features = [
    {
        title: "Ticket Management",
        description: "Organize, assign and resolve customer support tickets.",
        icon: Ticket
    },
    {
        title: "AI Support Assistant",
        description: "Deliver intelligent assistance with AI-powered conversations.",
        icon: Bot
    },
    {
        title: "Knowledge Base",
        description: "Generate accurate answers using your organization's documents.",
        icon: BookOpen
    }
];


export default function HomePage() {

    return (

        <div className="max-w-7xl mx-auto px-6">

            <section className="text-center py-24 md:py-32">

                <span className="bg-indigo-50 text-brand-700 px-4 py-2 rounded-full text-sm font-medium">

                    Intelligent customer support

                </span>


                <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight max-w-4xl mx-auto">

                    Better support.
                    <span className="text-brand-600 block">
                        Smarter conversations.
                    </span>

                </h1>


                <p className="mt-6 text-slate-500 text-lg max-w-2xl mx-auto">

                    Manage support tickets, resolve customer issues
                    and deliver intelligent assistance from one workspace.

                </p>


                <a
                    href="#features"
                    className="inline-flex items-center gap-2 mt-8 bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 rounded-lg"
                >

                    Explore features
                    <ArrowRight size={18} />

                </a>

            </section>


            <section
                id="features"
                className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-20 scroll-mt-8"
            >

                {features.map((feature) => {

                    const Icon = feature.icon;

                    return (

                        <article
                            key={feature.title}
                            className="bg-white border border-slate-200 rounded-xl p-6"
                        >

                            <div className="bg-indigo-50 text-brand-600 w-fit p-3 rounded-lg">

                                <Icon size={24} />

                            </div>


                            <h2 className="mt-5 text-lg font-semibold">
                                {feature.title}
                            </h2>


                            <p className="mt-2 text-slate-500 text-sm leading-relaxed">
                                {feature.description}
                            </p>

                        </article>

                    );

                })}

            </section>

        </div>

    );

}