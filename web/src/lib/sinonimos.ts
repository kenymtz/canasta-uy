// Cómo le dice la gente a cada producto. El nombre oficial del SIPC no siempre es el de todos
// los días: "Hipoclorito de sodio" es la lavandina o el agua Jane. El buscador mira estas palabras
// además del nombre; las tildes, las mayúsculas y los plurales no hacen falta.

interface OtrosNombres {
  /** Sinónimos, usos y formas de escribirlo */
  otros?: string;
  /** Marcas conocidas: sirven para encontrar el producto, pero se comparan todas */
  marcas?: string;
}

export const SINONIMOS: Record<string, OtrosNombres> = {
  // Almacén
  "Aceite de girasol": { marcas: "Óptimo, Uruguay, Río de la Plata" },
  "Aceite de maíz": { marcas: "Delicia, Río de la Plata" },
  "Aceite de soja": { marcas: "Condesa, Salad, Río de la Plata" },
  "Arroz blanco": { marcas: "Saman, Green Chef, Blue Patna, Aruba, Vidarroz" },
  "Arvejas en conserva": { otros: "petit pois, lata", marcas: "Cololó, Nidemar" },
  Azúcar: { marcas: "Azucarlito, Bella Unión" },
  "Café molido": { marcas: "Chaná, El Águila, Saint" },
  Cocoa: { otros: "cacao, chocolate en polvo, chocolatada", marcas: "Copacabana, Vascolet" },
  "Dulce de membrillo": { marcas: "Los Nietitos" },
  "Fideos al huevo": { otros: "pasta seca, tallarines, espaguetis, spaghetti", marcas: "Adria, Las Acacias, Cololó" },
  "Fideos semolados": {
    otros: "pasta seca, tallarines, espaguetis, spaghetti, moñitas, tirabuzones",
    marcas: "Adria, Las Acacias",
  },
  "Galletitas al agua": { otros: "galletas saladas, crackers", marcas: "Famosa, Maestro Cubano" },
  "Harina de maíz": { otros: "polenta", marcas: "Presto Pronta, Puritas, Gourmet, Arcor" },
  "Harina de trigo 000": { otros: "tres ceros", marcas: "Cañuelas, Cololó" },
  "Harina de trigo 0000": { otros: "cuatro ceros", marcas: "Cañuelas, Cololó, Primor" },
  Mayonesa: { otros: "aderezo", marcas: "Hellmann's, Hellmans, Uruguay" },
  "Mermelada de durazno": { otros: "jalea", marcas: "Los Nietitos, El Hogar" },
  "Pan de molde": { otros: "lactal, lacteado, sándwich, tostadas, rebanadas", marcas: "Bimbo, Los Sorchantes, Pan Catalán" },
  "Pan flauta": { otros: "pan francés, baguette, panadería" },
  "Pulpa de tomate": { otros: "salsa, puré, tuco", marcas: "Conaprole, De Ley, Gourmet" },
  "Sal fina": { otros: "sal de mesa", marcas: "Sek, Torrevieja, Urusal" },
  "Té negro en saquitos": { marcas: "Hornimans, La Virginia, President" },
  "Yerba mate": { marcas: "Canarias, Baldo, Del Cebador" },

  // Bebidas
  "Agua con gas": { otros: "soda, agua mineral", marcas: "Salus, Matutina, Nativa" },
  "Agua en bidón": { otros: "agua mineral", marcas: "Salus, Nativa" },
  "Agua sin gas": { otros: "agua mineral", marcas: "Salus, Matutina, Vitale" },
  Cerveza: { otros: "birra", marcas: "Pilsen, Patricia, Zillertal" },
  "Gaseosa cola": { otros: "refresco", marcas: "Coca Cola, Cocacola, Pepsi" },
  "Vino tinto": { otros: "tetrabrick, vino en caja", marcas: "Faisán, Santa Teresa, Tango" },

  // Carnes y fiambres
  "Aguja vacuna": { otros: "carne de vaca" },
  "Carne picada": { otros: "carne molida, carne de vaca" },
  Chorizos: { otros: "parrilla, asado", marcas: "Cattivelli, Centenario, La Familia" },
  Frankfurters: { otros: "panchos, salchichas, frankfruters", marcas: "Schneck, Ottonello, Centenario" },
  "Hamburguesas de carne": { otros: "burger", marcas: "Paty, Burgy, Schneck" },
  "Jamón cocido": { otros: "fiambre", marcas: "Cattivelli, Ottonello" },
  Leonesa: { otros: "fiambre", marcas: "Schneck, Ottonello, La Constancia" },
  "Nalga vacuna": { otros: "carne de vaca, milanesas" },
  "Paleta vacuna": { otros: "carne de vaca" },
  Peceto: { otros: "carne de vaca" },
  "Pescado fresco": { otros: "merluza, filete" },
  "Pollo entero": { otros: "ave", marcas: "Avícola del Oeste, Tres Arroyos" },
  "Rueda vacuna": { otros: "carne de vaca" },

  // Farmacia y cuidado
  Alcohol: { otros: "alcohol rectificado, desinfectante" },
  "Alcohol en gel": { otros: "sanitizante, desinfectante de manos", marcas: "Bioset" },
  Curitas: { otros: "banditas, venditas, apósitos", marcas: "Ready Plast" },
  "Gasa estéril": { otros: "vendas" },
  "Protector solar": { otros: "bloqueador, crema para el sol", marcas: "Dermaglós, Hawaiian Tropic, Eucerin, Sundown" },
  "Repelente en aerosol": { otros: "mosquitos, spray", marcas: "Off, Júpiter" },
  "Repelente en crema o gel": { otros: "mosquitos", marcas: "Off, Júpiter" },

  // Frutas y verduras
  Banana: { otros: "plátano" },
  Zapallo: { otros: "calabaza, calabacín, kabutiá" },

  // Higiene personal
  Afeitadora: { otros: "maquinita, máquina de afeitar, rasuradora", marcas: "Gillette, Xtreme" },
  Champú: { otros: "shampoo, champoo, lavar el pelo", marcas: "Sedal, Pantene, Dove, Fructis, Suave" },
  "Crema facial": { otros: "cara", marcas: "Asepxia" },
  "Desodorante en aerosol": { otros: "antitranspirante, spray", marcas: "Rexona, Axe, Dove" },
  "Jabón de tocador": { otros: "jabón de baño, jabón de manos", marcas: "Palmolive, Astral, Dove, Rexona, Neutrogena" },
  Pañales: { otros: "bebé", marcas: "Babysec, Huggies" },
  "Pañales para adultos": { otros: "incontinencia", marcas: "Readysec" },
  "Papel higiénico": { otros: "papel de baño, rollo", marcas: "Higienol, Elite, Sin Fin" },
  "Pasta dental": { otros: "dentífrico, pasta de dientes, crema dental", marcas: "Colgate, Kolynos, Pico Jenner" },
  Perfume: { otros: "fragancia, colonia" },
  Tinta: { otros: "tintura, teñir el pelo, cabello, decolorante", marcas: "Garnier, Nutrisse, Issue, Excellence" },
  "Toallitas femeninas": { otros: "toallas higiénicas, menstruales", marcas: "Ladysoft, Siempre Libre" },

  // Lácteos y huevos
  "Dulce de leche": { marcas: "Conaprole, Los Nietitos, Manjar" },
  Helado: { marcas: "Conaprole, Crufi" },
  Manteca: { otros: "mantequilla", marcas: "Conaprole, Kasdorf" },
  Margarina: { marcas: "Doriana, Adorita, Qualy" },
  "Queso rallado": { marcas: "Conaprole, Milky, Artesano" },
  Yogur: { otros: "yogurt, yoghurt", marcas: "Conaprole, Parmalat, Calcar" },

  // Limpieza
  "Detergente para vajilla": { otros: "lavavajillas, lavaplatos, jabón líquido", marcas: "Nevex, Hurra, Deterjane, Protergente" },
  "Hipoclorito de sodio": { otros: "lavandina, cloro, lejía, blanqueador", marcas: "Agua Jane, Sello Rojo, Solución Cristal" },
  "Jabón en barra para ropa": { otros: "jabón de lavar", marcas: "Bull Dog, Nevex, Primor" },
  "Jabón en polvo": { otros: "detergente para ropa, lavarropas", marcas: "Nevex, Skip, Drive" },

  // Útiles escolares
  "Cinta adhesiva": { otros: "esparadrapo, leuco", marcas: "Ready Plast" },
};
