var map = L.map('map').setView([4.5, 96.5], 7);

var osm = L.tileLayer(
'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
);

var topo = L.tileLayer(
'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
);

var googleSat = L.tileLayer(
'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
{
    maxZoom: 20,
    attribution: 'Google Satellite'
}
);

var esriSat = L.tileLayer(
'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
{
    maxZoom: 19,
    attribution: 'ESRI World Imagery'
}
);

osm.addTo(map);

L.control.scale().addTo(map);

var tahunDipilih = "2021";

var layerKabupaten;
var layerLuas;
var layerProduksi;
var layerProduktivitas;
var layerLabel;

var dataGeoJSON;
var layerControl;
var legend;
var pilihVariabel =
    document.getElementById(
        "pilihVariabel"
    );

var layerAktif = "Kabupaten/Kota";   // simpan layer aktif untuk load ulang data

// ======================
// WARNA LUAS PANEN
// ======================

function getColorLuas(nilai) {

    return nilai > 50000 ? "#1dbfe7" :   // sangat tinggi
           nilai > 25000 ? "#23ef19" :   // tinggi
           nilai > 10000 ? "#fff426" :   // sedang
                           "#f41717";    // rendah
}

function legendLuas() {

    if (legend) map.removeControl(legend);

    legend = L.control({position: "bottomright"});

    legend.onAdd = function () {

        var div = L.DomUtil.create("div", "info legend");

        div.innerHTML += "<b>Luas Panen Padi " + tahunDipilih + " (Ha)</b><br>";

        div.innerHTML +=
            '<i style="background:#1dbfe7"></i> > 50.000<br>' +
            '<i style="background:#23ef19"></i> 25.000 - 50.000<br>' +
            '<i style="background:#fff426"></i> 10.000 - 25.000<br>' +
            '<i style="background:#f41717"></i> < 10.000<br>';

        return div;
    };

    legend.addTo(map);
}

// ======================
// WARNA PRODUKSI
// ======================

function getColorProduksi(nilai) {

    return nilai > 500000 ? "#2082f9" :  // sangat tinggi
           nilai > 250000 ? "#35fa1f" :  // tinggi
           nilai > 100000 ? "#f8ff23" :  // sedang
                            "#ef1a1a";   // rendah
}

function legendProduksi() {

    if (legend) map.removeControl(legend);

    legend = L.control({position: "bottomright"});

    legend.onAdd = function () {

        var div = L.DomUtil.create("div", "info legend");

        div.innerHTML += "<b>Produksi Padi " + tahunDipilih + " (Ton)</b><br>";

        div.innerHTML +=
            '<i style="background:#2082f9"></i> > 50.0000<br>' +
            '<i style="background:#35fa1f"></i> 25.0000 - 50.0000<br>' +
            '<i style="background:#f8ff23"></i> 10.0000 - 25.0000<br>' +
            '<i style="background:#ef1a1a"></i> < 10.0000<br>';

        return div;
    };

    legend.addTo(map);
}

var warnaKab = [
"#e41a1c","#154974","#11ea0a","#984ea3","#ffea00",
"#9500f9","#a65628","#54ecf9","#999999","#66c2a5",
"#fc8d62","#8da0cb","#e78ac3","#a6d854","#362fff",
"#e5c494","#b3b3b3","#1b9e77","#fc520a","#7570b3",
"#66a61e","#e7298a","#a6761d"
];

var warnaIndex = {};

function getColorKabupaten(nama) {

    if (!(nama in warnaIndex)) {

        warnaIndex[nama] = Object.keys(warnaIndex).length;

    }

    return warnaKab[
        warnaIndex[nama] % warnaKab.length
    ];

}

function legendKabupaten(data) {

    if (legend) map.removeControl(legend);

    legend = L.control({position: "bottomright"});

    legend.onAdd = function () {

        var div = L.DomUtil.create("div", "info legend");

        div.innerHTML += "<b>Kabupaten</b><br>";

        var daftar = [];

        data.features.forEach(function(f){

            var nama = f.properties.NAME_2;

            if (!daftar.includes(nama)) {

                daftar.push(nama);

                var warna = getColorKabupaten(nama);

                div.innerHTML +=
                    '<i style="background:' + warna + '"></i> ' +
                    nama + '<br>';
            }

        });

        return div;
    };

    legend.addTo(map);
}

// ======================
// WARNA PRODUKTIVITAS
// ======================
function getColorProduktivitas(nilai) {

    return nilai > 6 ? "#062c65" :
           nilai > 5 ? "#0c8eff" :
           nilai > 4 ? "#13ff52" :
           nilai > 3 ? "#fab521" :
                       "#ff060a";

}

function legendProduktivitas() {

    if (legend) map.removeControl(legend);

    legend = L.control({position: "bottomright"});

    legend.onAdd = function () {

        var div = L.DomUtil.create("div", "info legend");

        div.innerHTML += "<b>Produktivitas Padi " + tahunDipilih + " (Ton/Ha)</b><br>";

        div.innerHTML +=
            '<i style="background:#062c65"></i> > 6<br>' +
            '<i style="background:#0c8eff"></i> 5 - 6<br>' +
            '<i style="background:#13ff52"></i> 4 - 5<br>' +
            '<i style="background:#fab521"></i> 3 - 4<br>' +
            '<i style="background:#ff060a"></i> < 3<br>';

        return div;
    };

    legend.addTo(map);
}

// ======================
// LOAD DATA
// ======================

function loadData() {

    fetch("data/aceh.geojson")
        .then(r => r.json())
        .then(data => {
                    dataGeoJSON = data;
    warnaIndex = {}; // reset warna kabupaten
    if (layerLabel) map.removeLayer(layerLabel);

layerLabel = L.layerGroup()

            if (layerKabupaten) map.removeLayer(layerKabupaten);
            if (layerLuas) map.removeLayer(layerLuas);
            if (layerProduksi) map.removeLayer(layerProduksi);
            if (layerProduktivitas) map.removeLayer(layerProduktivitas);
            if (layerControl) map.removeControl(layerControl);


            // =================
            // LAYER LUAS PANEN
            // =================

            layerLuas = L.geoJSON(data, {

style: function(f) {

    var nilai = Number(
        f.properties["LUAS_PANEN" + tahunDipilih]
    );

    return {
        color: "black",
        weight: 1,
        fillColor: getColorLuas(nilai),
        fillOpacity: 0.7
    };
},

onEachFeature: function (f, l) {

    var p = f.properties;

    var luas = Number(p["LUAS_PANEN" + tahunDipilih]);
    var produksi = Number(p["PRODUKSI_" + tahunDipilih]);

    var produktivitas = produksi / luas;

    var nama = p.NAME_2;

    var fileLogo = namaLogo(nama);

    var html =

"<center>" +

"<img src='img/logo/" + fileLogo + ".png' width='60'><br>" +

"<b style='font-size:16px'>" + nama + "</b><br>" +
"Tahun : " + tahunDipilih +

"<hr>" +

"<table style='width:100%; font-size:13px'>" +

"<tr>" +
"<td>🌾 Luas Panen Padi :</td>" +
"<td align='right'><b>" + formatAngka(luas) +  " ha" + "</b></td>" +
"</tr>" +

"<tr>" +
"<td>📦 Produksi Padi :</td>" +
"<td align='right'><b>" + formatAngka(produksi) + " ton" + "</b></td>" +
"</tr>" +

    "<tr>" +
    "<td>📊 Produktivitas Padi :</td>" +
    "<td align='right'><b>" +
    formatAngka(produktivitas.toFixed(2)) +
    " ton/ha</b></td>" +
    "</tr>" +

"</table>" +

"</center>";


l.bindPopup(html);
l.bindTooltip(
    html,
    {
        sticky: true,
        direction: "top"
    }
);
var pt = turf.pointOnFeature(f);

var center = pt.geometry.coordinates;

var latlng = [center[1], center[0]];

layerLabel.addLayer(

    L.marker(latlng, {
        icon: L.divIcon({
            className: "labelKab",
            html: f.properties.NAME_2,
            iconSize: [100, 20]
        }),
        interactive: false
    })

);

 // ====================
    // HOVER EFFECT
    // ====================
    
l.on("mouseover", function () {

    highlightStyle(l);

});

l.on("mouseout", function () {

    layerLuas.resetStyle(l);

});
                }

            });



            // =================
            // LAYER PRODUKSI
            // =================

            layerProduksi = L.geoJSON(data, {

style: function(f) {

    var nilai = Number(
        f.properties["PRODUKSI_" + tahunDipilih]
    );

    return {
        color: "black",
        weight: 1,
        fillColor: getColorProduksi(nilai),
        fillOpacity: 0.7
    };
},

onEachFeature: function (f, l) {

    var p = f.properties;

    var luas = Number(p["LUAS_PANEN" + tahunDipilih]);
    var produksi = Number(p["PRODUKSI_" + tahunDipilih]);

    var produktivitas = produksi / luas;

    var nama = p.NAME_2;

    var fileLogo = namaLogo(nama);

    var html =

"<center>" +

"<img src='img/logo/" + fileLogo + ".png' width='60'><br>" +

"<b style='font-size:16px'>" + nama + "</b><br>" +
"Tahun : " + tahunDipilih +

"<hr>" +

"<table style='width:100%; font-size:13px'>" +

"<tr>" +
"<td>🌾 Luas Panen Padi :</td>" +
"<td align='right'><b>" + formatAngka(luas) + " ha" + "</b></td>" +
"</tr>" +

"<tr>" +
"<td>📦 Produksi Padi :</td>" +
"<td align='right'><b>" + formatAngka(produksi) + " ton" + "</b></td>" +
"</tr>" +

    "<tr>" +
    "<td>📊 Produktivitas Padi :</td>" +
    "<td align='right'><b>" +
    formatAngka(produktivitas.toFixed(2)) +
    " ton/ha</b></td>" +
    "</tr>" +

"</table>" +

"</center>";


l.bindPopup(html);
l.bindTooltip(
    html,
    {
        sticky: true,
        direction: "top"
    }
);

var pt = turf.pointOnFeature(f);

var center = pt.geometry.coordinates;

var latlng = [center[1], center[0]];

layerLabel.addLayer(

    L.marker(latlng, {
        icon: L.divIcon({
            className: "labelKab",
            html: f.properties.NAME_2,
            iconSize: [100, 20]
        }),
        interactive: false
    })

);


  // ====================
    // HOVER EFFECT
    // ====================

l.on("mouseover", function () {

    highlightStyle(l);

});

l.on("mouseout", function () {

    layerProduksi.resetStyle(l);

});
                }

            });

            
// =================
// LAYER PRODUKTIVITAS
// =================

layerProduktivitas = L.geoJSON(data, {

    style: function(f) {

        var luas = Number(
            f.properties["LUAS_PANEN" + tahunDipilih]
        );

        var produksi = Number(
            f.properties["PRODUKSI_" + tahunDipilih]
        );

        var nilai = produksi / luas;

        return {
            color: "black",
            weight: 1,
            fillColor: getColorProduktivitas(nilai),
            fillOpacity: 0.7
        };
    },

onEachFeature: function (f, l) {

    var p = f.properties;

    var luas = Number(p["LUAS_PANEN" + tahunDipilih]);
    var produksi = Number(p["PRODUKSI_" + tahunDipilih]);

    var produktivitas = produksi / luas;

    var nama = p.NAME_2;

    var fileLogo = namaLogo(nama);

    var html =

    "<center>" +

    "<img src='img/logo/" + fileLogo + ".png' width='60'><br>" +

    "<b style='font-size:16px'>" + nama + "</b><br>" +
    "Tahun : " + tahunDipilih +

    "<hr>" +

    "<table style='width:100%; font-size:13px'>" +

    "<tr>" +
    "<td>🌾 Luas Panen Padi :</td>" +
    "<td align='right'><b>" + formatAngka(luas) + " ha</b></td>" +
    "</tr>" +

    "<tr>" +
    "<td>📦 Produksi Padi :</td>" +
    "<td align='right'><b>" + formatAngka(produksi) + " ton</b></td>" +
    "</tr>" +

    "<tr>" +
    "<td>📊 Produktivitas Padi :</td>" +
    "<td align='right'><b>" +
    formatAngka(produktivitas.toFixed(2)) +
    " ton/ha</b></td>" +
    "</tr>" +

    "</table>" +

    "</center>";

    l.bindPopup(html);

    l.bindTooltip(html, {
        sticky: true,
        direction: "top"
    });

    l.on("mouseover", function () {
        highlightStyle(l);
    });

    l.on("mouseout", function () {
        layerProduktivitas.resetStyle(l);
    });
}

});

// =================
// LAYER KABUPATEN
// =================

layerKabupaten = L.geoJSON(data, {

    style: function(f) {

        var nama = f.properties.NAME_2;

        return {
            color: "black",
            weight: 1,
            fillColor: getColorKabupaten(nama),
            fillOpacity: 0.7
        };
    },

onEachFeature: function (f, l) {

    var p = f.properties;

    var luas = Number(p["LUAS_PANEN" + tahunDipilih]);
    var produksi = Number(p["PRODUKSI_" + tahunDipilih]);

    var produktivitas = produksi / luas;

    var nama = p.NAME_2;

    var fileLogo = namaLogo(nama);

    var html =

        "<center>" +
       
"<img src='img/logo/" + fileLogo + ".png' width='60'><br>" +

"<b style='font-size:16px'>" + nama + "</b><br>" +
"Tahun : " + tahunDipilih +

"<hr>" +

"<table style='width:100%; font-size:13px'>" +

"<tr>" +
"<td>🌾 Luas Panen Padi :</td>" +
"<td align='right'><b>" + formatAngka(luas) + " ha" + "</b></td>" +
"</tr>" +

"<tr>" +
"<td>📦 Produksi Padi :</td>" +
"<td align='right'><b>" + formatAngka(produksi) + " ton" + "</b></td>" +
"</tr>" +

 "<tr>" +
    "<td>📊 Produktivitas Padi :</td>" +
    "<td align='right'><b>" +
    formatAngka(produktivitas.toFixed(2)) +
    " ton/ha</b></td>" +
    "</tr>" +

"</table>" +

"</center>";

        l.bindPopup(html);
        l.bindTooltip(
    html,
    {
        sticky: true,
        direction: "top"
    }
);

var pt = turf.pointOnFeature(f);

var center = pt.geometry.coordinates;

var latlng = [center[1], center[0]];

layerLabel.addLayer(

    L.marker(latlng, {
        icon: L.divIcon({
            className: "labelKab",
            html: f.properties.NAME_2,
            iconSize: [100, 20]
        }),
        interactive: false
    })

);


        l.on("mouseover", function () {

            highlightStyle(l);

        });

        l.on("mouseout", function () {

            layerKabupaten.resetStyle(l);

        });

    }

});

// =================
// SEARCH KABUPATEN
// =================

if (map.searchControl) {
    map.removeControl(map.searchControl);
}

map.searchControl = new L.Control.Search({

    layer: layerKabupaten,
    propertyName: "NAME_2",

    position: "topleft",

    zoom: 9,

    moveToLocation: function(latlng, title, map) {

        map.fitBounds(latlng.layer.getBounds());

    }

});

map.addControl(map.searchControl);

            // =================
            // CONTROL LAYER
            // =================

var baseMaps = {

    "OpenStreetMap": osm,

    "Topography": topo,

    "Google Satellite": googleSat,

    "ESRI Satellite HD": esriSat

};

var overlayLayers = {
    "Kabupaten/Kota": layerKabupaten,
    "Luas Panen Padi": layerLuas,
    "Produksi Padi": layerProduksi,
    "Produktivitas Padi": layerProduktivitas
};

layerControl = L.control.layers(baseMaps, overlayLayers).addTo(map);
map.off("overlayadd");
map.off("overlayremove");

map.on("overlayadd", function(e) {

    clearSearchMarker();

    // matikan semua layer dulu

    if (map.hasLayer(layerKabupaten) && e.name !== "Kabupaten/Kota") {
        map.removeLayer(layerKabupaten);
    }

    if (map.hasLayer(layerLuas) && e.name !== "Luas Panen Padi") {
        map.removeLayer(layerLuas);
    }

    if (map.hasLayer(layerProduksi) && e.name !== "Produksi Padi") {
        map.removeLayer(layerProduksi);
    }
    if (map.hasLayer(layerProduktivitas) && e.name !== "Produktivitas Padi") {
        map.removeLayer(layerProduktivitas);
    }

    // simpan layer aktif
    layerAktif = e.name;

    // update legend

    if (legend) map.removeControl(legend);

    if (e.name === "Kabupaten/Kota") legendKabupaten(data);
    if (e.name === "Luas Panen Padi") legendLuas();
    if (e.name === "Produksi Padi") legendProduksi();
    if (e.name === "Produktivitas Padi") legendProduktivitas();

    layerLabel.addTo(map);
});


map.on("overlayremove", function(e) {

    clearSearchMarker();

    if (map.hasLayer(layerLabel)) {
        map.removeLayer(layerLabel);
    }

    if (legend) map.removeControl(legend);

});

// matikan semua layer dulu

if (map.hasLayer(layerKabupaten)) map.removeLayer(layerKabupaten);
if (map.hasLayer(layerLuas)) map.removeLayer(layerLuas);
if (map.hasLayer(layerProduksi)) map.removeLayer(layerProduksi);
if (map.hasLayer(layerProduktivitas)) map.removeLayer(layerProduktivitas);
if (map.hasLayer(layerLabel)) map.removeLayer(layerLabel);

if (legend) map.removeControl(legend);


// =====================
// AKTIFKAN SESUAI PILIHAN
// =====================

if (layerAktif === "Kabupaten/Kota") {

    layerKabupaten.addTo(map);   // ← checkbox nyala di sini
    layerLabel.addTo(map);
    legendKabupaten(data);

}

else if (layerAktif === "Luas Panen Padi") {

    layerLuas.addTo(map);        // ← checkbox nyala di sini
    layerLabel.addTo(map);
    legendLuas();

}

else if (layerAktif === "Produksi Padi") {

    layerProduksi.addTo(map);    // ← checkbox nyala di sini
    layerLabel.addTo(map);
    legendProduksi();

}

else if (layerAktif === "Produktivitas Padi") {

    layerProduktivitas.addTo(map);
    layerLabel.addTo(map);
    legendProduktivitas();

}
        });

}

function formatAngka(x) {

    return Number(x).toLocaleString("id-ID");

}

function namaLogo(namaKab) {

    return namaKab
        .toLowerCase()
        .replace(/ /g, "_");

}



function highlightStyle(layer) {

    layer.setStyle({
        weight: 4,
        color: "#fbff00",
        fillOpacity: 1
    });

    layer.bringToFront();

}

function resetStyle(layer, defaultStyle) {

    layer.setStyle(defaultStyle);

}
function clearSearchMarker() {

    if (map.searchControl &&
        map.searchControl._markerSearch) {

        map.removeLayer(
            map.searchControl._markerSearch
        );

    }

}
loadData();



// ======================
// DROPDOWN TAHUN
// ======================

var slider = document.getElementById("tahunSlider");
var label = document.getElementById("tahunLabel");

slider.addEventListener("input", function () {

    clearSearchMarker();

    tahunDipilih = this.value;

    label.innerHTML = tahunDipilih;

    var terakhir = layerAktif;

    layerAktif = terakhir;

    loadData();

});

map.on("mousemove", function(e){

    document.getElementById("koordinat").innerHTML =
        "Lat: " + e.latlng.lat.toFixed(4) +
        " | Lng: " + e.latlng.lng.toFixed(4);

});



// ======================
// GRAFIK
// ======================
function getNiceScale(maxValue) {

    var exp =
        Math.floor(
            Math.log10(maxValue)
        );

    var base =
        Math.pow(10, exp);

    var niceMax =
        Math.ceil(
            maxValue / base
        ) * base;

    var step =
        niceMax / 5;

    return {
        max: niceMax,
        step: step
    };

}

function formatAngka(x) {

    return x.toLocaleString(
        "id-ID",
        {
            maximumFractionDigits: 2
        }
    );

}

function buatGrafik() {

    if (!dataGeoJSON) return;

    var variabel =
        pilihVariabel.value;
    var tahunGrafik =
        pilihTahunGrafik.value;

var satuan = "";

if (variabel == "LUAS_PANEN")
    satuan = " Ha";

if (variabel == "PRODUKSI")
    satuan = " Ton";

if (variabel == "PRODUKTIVITAS")
    satuan = " Ton/Ha";

    var labels = [];

    var nilai = [];

    dataGeoJSON.features.forEach(function(f){

        var p = f.properties;

        var nama = p.NAME_2;

        var luas =
            Number(
                p[
                    "LUAS_PANEN" +
                    tahunGrafik
                ]
            );

        var produksi =
            Number(
                p[
                    "PRODUKSI_" +
                    tahunGrafik
                ]
            );

        var produktivitas =
            produksi / luas;


        var v;


        if (variabel == "LUAS_PANEN") {

            v = luas;

        }

        if (variabel == "PRODUKSI") {

            v = produksi;

        }

        if (variabel == "PRODUKTIVITAS") {

            v = produktivitas;

        }


        labels.push(nama);

        nilai.push(v);

    });


    // =====================
    // AUTO RANGE
    // =====================

var maxNilai =
    Math.max(...nilai);

var scale =
    getNiceScale(maxNilai);

var maxChart =
    scale.max;

var step =
    scale.step;


    var ctx =
        document
        .getElementById("chartPadi")
        .getContext("2d");


    if (window.chart) {

        window.chart.destroy();

    }


    window.chart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

datasets: [

{
    label:
        variabel +
        " Tahun " +
        tahunGrafik,

    data: nilai,

    backgroundColor:
        "rgba(33,150,243,0.7)",

    borderRadius: 3,

    barPercentage: 0.9,

    categoryPercentage: 0.8

}
]

        },

options: {

    responsive: true,

    maintainAspectRatio: false,
interaction: {

    mode: "index",

    intersect: false

},
    plugins: {

        legend: {

            display: false

        },

        title: {

    display: true,

    text: [

        "GRAFIK " +
        variabel.replace("_", " ") +
        " PADI PROVINSI ACEH",

        "Tahun " +
        tahunGrafik

    ],

    font: {

        size: 14,

        weight: "bold"

    },

    color: "#0d47a1",

    padding: {

        top: 8,

        bottom: 12

    }

},

tooltip: {

    mode: "index",

    intersect: false,

    backgroundColor: "#ffffff",

    titleColor: "#000",

    bodyColor: "#000",

    borderColor: "#1976d2",

    borderWidth: 1,

    callbacks: {

        label: function(context) {

            var v =
                context.raw;

            return (
                formatAngka(v) +
                satuan
            );

        }

    }

}

    },

    scales: {

        x: {

            ticks: {

                maxRotation: 45,

                minRotation: 45,

                font: {

                    size: 10

                }

            }

        },

        y: {

            beginAtZero: true,

            max: maxChart,

            ticks: {

                stepSize: step,

                callback: function(v) {

                    return formatAngka(v);

                }

            },

            grid: {

                color:
                    "rgba(0,0,0,0.1)"

            }

        }

    }

}

    });

}

var pilihTahunGrafik =
    document.getElementById("pilihTahunGrafik");

var btnGrafik =
    document.getElementById("btnGrafik");

var modalGrafik =
    document.getElementById("modalGrafik");

var closeGrafik =
    document.getElementById("closeGrafik");


btnGrafik.onclick = function () {

    modalGrafik.style.display = "flex";

    buatGrafik();

};

pilihVariabel.onchange =
    function () {

        buatGrafik();

    };

pilihTahunGrafik.onchange =
    function () {

        buatGrafik();

    };
    
closeGrafik.onclick = function () {

    modalGrafik.style.display = "none";

};
