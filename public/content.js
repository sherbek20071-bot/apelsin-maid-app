// Cleaners and job photos that are part of the site itself.
// Cleaner: {name, role, experience, best, languages, about, checked:true, photo:"photos/name.jpg"}
// Job:     {title, note, area, shape (width / height), before:"photos/x-before.webp", after:"photos/x-after.webp"}
{
const j=(id,title,shape,note)=>({title,shape,note,before:`photos/${id}-before.webp`,after:`photos/${id}-after.webp`});
window.APELSIN={
 team:[{name:'Bek',role:'Owner',about:'Reads every request himself and comes back with your price, usually within a couple of hours. Answers his own phone.'}],
 jobs:[
  j('kitchen','Kitchen clean',1.41,'There was a counter under there.'),
  j('oven','Oven clean',.54,'Burnt-on grease, gone.'),
  j('stove','Stove clean',.65,'Cooktop, door and inside.'),
  j('bedroom','Bedroom clean',1.39,'Turns out it has a floor.'),
  j('fridge','Fridge clean',.5,'Every shelf, every seal.'),
  j('freezer','Freezer clean',.91,'Down to the bare drawer.'),
  j('office','Office clean',1.25,'You can walk through it now.')]
};
}
