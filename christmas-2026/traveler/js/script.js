// Source for state fun facts (some have been changed for inside jokes): https://www.infoplease.com/us/states/fifty-states-and-fifty-fun-facts
const STATE_NOTES = {
    'US-AL': "George Washington Carver discovered over 300 peanut uses here.",
    'US-AK': "Has 6,640 miles of coastline, more than all others combined.",
    'US-AZ': "Tucson has the most telescopes in the world.",
    'US-AR': "Home to the only active U.S. diamond mine.",
    'US-CA': "Home to 4,000-year-old bristlecone pines and Silicon Valley.",
    'US-CO': "Sole state to decline hosting the Winter Olympics (1976).",
    'US-CT': "Published the first American cookbook in Hartford in 1796.",
    'US-DE': "Built North America's first log cabins in 1683.",
    'US-FL': "Home to Walt Disney World and Cape Canaveral launches.",
    'US-GA': "Juliette Gordon Low founded the Girl Scouts here in 1912.",
    'US-HI': "Only U.S. state with a royal palace (Iolani).",
    'US-ID': "Island Park boasts America's longest main street at 33 miles.",
    'US-IL': "Home of the Sears Tower and the Ice Cream Sundae.",
    'US-IN': "Hosts the Indy 500 and the world's largest children's museum.",
    'US-IA': "Dubuque has the shortest, steepest U.S. railroad at 60°.",
    'US-KS': "Helium was discovered at the University of Kansas in 1905.",
    'US-KY': "Home to the Kentucky Derby and 300-mile Mammoth-Flint Cave.",
    'US-LA': "Produces 98% of the world's crayfish and hosts Mardi Gras.",
    'US-ME': "West Quoddy Head is the easternmost point in the U.S.",
    'US-MD': "Opened the first U.S. umbrella factory in Baltimore in 1928.",
    'US-MA': "Hosted the first World Series (1903) and the Boston Marathon.",
    'US-MI': "Battle Creek is the Cereal Bowl of America.",
    'US-MN': "Home to 3.8-billion-year-old rock and the Mall of America.",
    'US-MS': "Birthplace of the blues; Coca-Cola first bottled here in 1894.",
    'US-MO': "Home to Mark Twain, Tom Sawyer, and the Gateway Arch.",
    'US-MT': "Grasshopper Glacier still has grasshoppers frozen in its ice.",
    'US-NE': "Lincoln houses the world's only roller skating museum.",
    'US-NV': "Produces more gold than South Africa; home to rare pupfish.",
    'US-NH': "First used artificial rain in 1947 to fight a forest fire.",
    'US-NJ': "Armpit of America, don't go here.",
    'US-NM': "Smokey Bear is buried in Smokey Bear Historical State Park.",
    'US-NY': "The best state.",
    'US-NC': "Site of the Wright brothers' first powered flight in 1903.",
    'US-ND': "Pierce County marks the geographic center of North America.",
    'US-OH': "Cleveland installed the first electric traffic lights in 1914.",
    'US-OK': "Installed the world's first parking meter in 1935.",
    'US-OR': "Portland has the world's smallest park (452 square inches).",
    'US-PA': "Published America's first magazine in Philadelphia in 1741.",
    'US-RI': "Rhode Island Red chickens were first bred here in 1854.",
    'US-SC': "Created the first U.S. tea farm near Summerville in 1890.",
    'US-SD': "Home to Mount Rushmore and Evans' Plunge warmwater pool.",
    'US-TN': "Home to Elvis Presley's Graceland and the Great Smoky Mountains.",
    'US-TX': "Home to the Alamo and Houston's NASA space headquarters.",
    'US-UT': "Home to the Great Salt Lake and 290-foot Rainbow Bridge.",
    'US-VT': "Largest U.S. maple syrup producer and birthplace of Ben & Jerry's.",
    'US-VA': "Home to Colonial Williamsburg and a 1796 George Washington statue.",
    'US-WA': "Wait I thought this was Idaho.",
    'US-WV': "Produces most of the country's glass marbles around Parkersburg.",
    'US-WI': "The typewriter was invented in Milwaukee in 1867.",
    'US-WY': "Home to Yellowstone, the world's first national park.",
    'US-DC': "The true Washington."
};

const MARKERS = [
    { name: "Washington D.C.", coords: [38.9072, -77.0369], code: "US-DC" }
]

const map = new jsVectorMap({
    selector: "#us-map",
    map: "us_merc_en",
    markers: MARKERS,
    onRegionTooltipShow(event, tooltip, code) {
        const extra = STATE_NOTES[code] ? ` - ${STATE_NOTES[code]}` : "";
        tooltip.text(`${tooltip.text()}${extra}`);
    },
    onMarkerTooltipShow(event, tooltip, index) {
        const marker = MARKERS[index];
        const extra = STATE_NOTES[marker.code] ? ` - ${STATE_NOTES[marker.code]}` : "";
        tooltip.text(`${tooltip.text()}${extra}`);
    }
});
