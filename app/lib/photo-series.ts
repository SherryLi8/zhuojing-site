// Shared by the portfolio overview and the series reader. Keep URL ids stable.
export const photoSeries = [
  {
    id: "november", count: 4,
    img: "/Images/Photos/November/lake.webp",
    en: { title: "After the Lake", location: "November", note: "Fishing lines cross the water. After dark, beams of light cross the street. Olympus XA2, November 2026." },
    zh: { title: "湖边之后", location: "十一月", note: "白天，几根钓线斜着伸进湖里。入夜，几束光从楼顶斜照下来。奥林巴斯 XA2，2026 年 11 月。" },
  },
  {
    id: "new-york", count: 7,
    img: "/Images/Photos/1. New York/Featured.jpg",
    en: { title: "Winter Streets", location: "New York", note: "Snow on a bicycle seat. Footprints in the park. The city keeps moving." },
    zh: { title: "冬日街头", location: "纽约", note: "雪落在车座上，公园里留下几行脚印。街上的人还在赶路。" },
  },
  {
    id: "guiyang", count: 10,
    img: "/Images/Photos/2.Guiyang/LP.jpg",
    en: { title: "Hills & Water", location: "Guiyang", note: "A bridge across the hills, a path beside the falls. Familiar ways through a hometown." },
    zh: { title: "山水之间", location: "贵阳", note: "桥从山间穿过，小路绕到瀑布旁。都是家乡熟悉的路。" },
  },
  {
    id: "los-angeles", count: 8,
    img: "/Images/Photos/Los Angeles/LP主图.jpg",
    en: { title: "Hard Light", location: "Los Angeles", note: "On the sidewalk, the edge of a building cuts the afternoon in two." },
    zh: { title: "硬光", location: "洛杉矶", note: "楼影落在人行道上，把下午切成两半。" },
  },
  {
    id: "usc", count: 10,
    img: "/Images/Photos/USC/LP主图.JPG",
    en: { title: "Courtyards", location: "USC", note: "A flowering tree, a brick arch, a patch of shade on the way to class." },
    zh: { title: "庭院", location: "南加大", note: "一树花，红砖拱廊，上课路上的一片树荫。" },
  },
  {
    id: "yosemite", count: 10,
    img: "/Images/Photos/Yosemite/000236660001_副本.jpg",
    en: { title: "Stone & Sky", location: "Yosemite", note: "In black and white, the valley walls give the sky its shape." },
    zh: { title: "石与天", location: "优胜美地", note: "黑白影像里，山壁勾出了天空的形状。" },
  },
  {
    id: "florida", count: 10,
    img: "/Images/Photos/Florida/IMG_2368_副本.JPG",
    en: { title: "By the Sea", location: "Florida", note: "Blue chairs at an empty table, blue umbrellas in a row along the shore." },
    zh: { title: "海边", location: "佛罗里达", note: "空桌旁的蓝椅子，海岸边一排蓝色遮阳伞。" },
  },
];

export function localizedSeries(lang: "zh" | "en") {
  return photoSeries.map(item => ({ ...item, ...item[lang] }));
}
