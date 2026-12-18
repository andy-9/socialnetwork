import React, { useState, useEffect } from "react";
import axios from "./axios";

export default function Hello() {
    const [first, setFirst] = useState("Andrea");
    const [country, setCountry] = useState("");
    const [countries, setCountries] = useState([]);

    useEffect(() => {});

    useEffect(() => {
        axios
            .get(`http://flame-egg.glitch.me/?q=${country}`)
            .then(({ data }) => {
                setCountries(data);
            });

        // cleanup-function:
        return () => {};
    }, [country]);

    return (
        <div>
            <p>Hello {first}, we&apos;re learning hooks today.</p>

            {/* onChange will run every time I put something in the input field, update {first} and render immediately: */}
            <input onChange={(e) => setFirst(e.target.value)} />

            <input onChange={(e) => setCountry(e.target.value)} />

            <ul>
                {countries.map((each) => (
                    <li key={each}>{each}</li>
                ))}
            </ul>
            {/* "each" can be called anything, could also be "country". "key" is passed a unique identifier, e.g. each.id*/}
        </div>
    );
}
