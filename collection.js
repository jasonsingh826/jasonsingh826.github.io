// Public index. The page never imports repositories or photos automatically.
// Add a project with { title: 'Name', link: 'https://...', meta: '...', cover: 'cover.jpg' }.
// For an album, use { title: 'Name', meta: '...', images: [{ src: 'one.jpg', alt: 'Description', caption: 'Caption' }] }.
// An entry with a link appears in Projects. An entry with images also appears in Gallery.
// Files and thumbnails may use paths relative to this folder, or full URLs.
const collection = [
  {
    title: 'Vadaketh House',
    link: 'https://jasonsingh826.github.io/vadaketh-house/',
    meta: 'Architecture · Singapore · 2026',
    medium: 'AI design studies',
    highlights: ['gate','lounge','dine','garden','evening'],
    images: [
      ['gate','Street entrance','A shaded path through the slatted gate to a two-storey house in Singapore.'],
      ['walk','Under the library','A planted walkway leads past framed artwork towards the dining table.'],
      ['porch','Reading porch','Three linen chairs under the eaves face the front garden.'],
      ['mud','Mudroom','Teak lockers and a cane bench beside the entrance.'],
      ['lounge','Garden lounge','Cane armchairs frame the view across the lawn.'],
      ['tv','TV corner','A pale sofa and low armchairs beside an open garden wall.'],
      ['dine','Dining pavilion','A round table for ten under a timber roof and a pleated pendant.'],
      ['connection','Coffee and wine bar','A stone counter and low black drawers beside the dining area.'],
      ['wet','Cooking kitchen','Parallel stone counters and a wide serving hatch.'],
      ['garden','From the lawn','The lounge and covered dining pavilion open onto the grass.'],
      ['workshop','Rear pavilion','A workbench, exercise equipment and a sofa share the garden room.'],
      ['parents','Garden suite','An oak bed looks towards a private planted terrace.'],
      ['verandah','Tea verandah','Timber armchairs beside the garden.'],
      ['guest','Guest suite','A high window frames the canopy above the guest bed.'],
      ['laundry','Laundry','A long worktop above two machines catches dappled light.'],
      ['single','Single room','A single bed with storage under the mattress and a reading lamp.'],
      ['helpers','Garden alcove','A window sofa and landscape print in the small lounge.'],
      ['stairs','Stair landing','Slim balusters and a teak handrail frame a view of the trees.'],
      ['library','The library bridge','Two screens above a long desk beside wall-to-wall bookshelves.'],
      ['main','Main bedroom','White linen and a pale headboard beside a shaded window.'],
      ['kids','Child’s bedroom','A bed and small writing desk facing tropical foliage.'],
      ['bath','Shared bathroom','Stone shower walls and a timber vanity.'],
      ['guestup','Upstairs guest room','A desk and a linen bed at the end of the upper gallery.'],
      ['evening','At dusk','The porch lights glow behind dark timber screens at blue hour.']
    ].map(([key,caption,alt])=>({ key, caption, alt, src: key+'.webp', thumb:'t-'+key+'.webp',
      position: ['gate','evening'].includes(key) ? '50% 26%' : '50% 50%' }))
  }
]
