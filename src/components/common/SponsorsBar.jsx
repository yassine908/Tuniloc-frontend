import React from 'react';
import { useLanguage } from './Language/LanguageContext';

const sponsors = [
    { name: 'TunisSoft', icon: 'bi-cpu' },
    { name: 'MedVillas', icon: 'bi-house-heart' },
    { name: 'SunStay', icon: 'bi-sun' },
    { name: 'SafeHome', icon: 'bi-shield-check' },
    { name: 'PropertyX', icon: 'bi-building' },
    { name: 'SmartKey', icon: 'bi-key' },
    { name: 'CloudNest', icon: 'bi-cloud' },
    { name: 'TravelTN', icon: 'bi-globe-americas' },
];

function SponsorsBar() {
    const { t } = useLanguage();
    const doubledSponsors = [...sponsors, ...sponsors];

    return (
        <section className="sponsors-bar">
            <div className="container">
                <p className="sponsors-bar-label">{t('Ils nous font confiance', 'Trusted by leading brands', 'علامات تجارية رائدة تثق بنا')}</p>
            </div>
            <div className="sponsors-track-wrapper">
                <div className="sponsors-track">
                    {doubledSponsors.map((sponsor, index) => (
                        <div key={`${sponsor.name}-${index}`} className="sponsor-item">
                            <i className={`bi ${sponsor.icon}`}></i>
                            <span>{sponsor.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default SponsorsBar;
