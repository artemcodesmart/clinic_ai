import { useParams } from "react-router-dom";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Services from "../components/Services";
import Doctors from "../components/Doctors";
import About from "../components/About";
import "./Home.css";

function Home() {
    const { slug } = useParams();

    return (
        <div className="home-page">
            <Header />
            <main>
                <Hero />
                <Services />
                <Doctors slug={slug} />
                <About />
            </main>
        </div>
    );
}

export default Home;