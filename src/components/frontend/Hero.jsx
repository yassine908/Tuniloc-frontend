import React from 'react';

function HeroSection() {
    return (
        <main>
            
            
            {/*Gradient image */}
            <img className="absolute top-0 opacity-60 -z-10  mix-blend-screen" src="/back.png" alt="background" />

            {/*Blur effect*/}
            <div className="h-0 w-[70rem] absolute top-[20%] right-[-5%] shadow-[0_0_900px_20px_#60a5fa] -rotate-[30deg] z-10"></div>



        </main>
        
    );
}

export default HeroSection;