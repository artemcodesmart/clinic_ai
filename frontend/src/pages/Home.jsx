
import { useParams } from "react-router-dom";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Services from "../components/Services";
import Doctors from "../components/Doctors";
import About from "../components/About";

function Home() {
    const { slug } = useParams();

    return (
        <div className="min-h-screen bg-[#F5F8F9] text-[#123D35]">
            <Header slug={slug} />

            <main className="w-full">
                <Hero slug={slug} />
                <Services slug={slug} />
                <Doctors slug={slug} />
                <About slug={slug} />
            </main>
        </div>
    );
}

export default Home;
