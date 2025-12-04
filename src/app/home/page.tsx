import React from 'react'
import Navbar from '../components/Navbar'
import Hero from '../partials/Hero'
import RunningText from '../components/RunningText'
import Product from '../partials/Product'
import Why from '../partials/Why'
import HowItWorks from '../partials/HowItWorks'
import Footer from '../partials/Footer'

export default function HomePage() {
    return (
        <>
            <Navbar />
            <Hero />
            <div className="relative h-40 mt-8">
                <div className="absolute inset-0">
                    <RunningText
                        angle={2}
                        bgClass="bg-emerald-400"
                        borderClass="border-emerald-500"
                        items={["GYM", "FITFIND", "PILATES"]}
                    />
                </div>
                <div className="absolute inset-0 -top-4">
                    <RunningText
                        angle={-2}
                        bgClass="bg-emerald-500"
                        borderClass="border-emerald-400"
                        reverse
                        items={["CARDIO", "CLASSES", "HEALTH"]}
                    />
                </div>
            </div>
            <Product />
            <Why />
            <HowItWorks />
            <Footer />
        </>
    )
}
