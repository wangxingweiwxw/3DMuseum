# 网页标本来源、尺度与使用条件

核对日期：2026-12-10。来源是史密森机构，**不是 MorphoSource，也不是上海自然博物馆馆藏扫描**。MorphoSource 本轮访问被网站访问保护拒绝；用户已明确选择以史密森官方标本先完成原型。

## 三角龙

- 名称：Triceratops horridus，USNM PAL 500000。
- 馆方条目与开放使用声明：https://www.si.edu/object/triceratops-horridus-marsh-1889:nmnhpaleobiology_3572783
- 官方 3D 场景清单：https://3d-api.si.edu/content/document/3d_package:d8c623be-4ebc-11ea-b77f-2e728ce88125/document.json
- 下载文件：https://3d-api.si.edu/content/document/3d_package:d8c623be-4ebc-11ea-b77f-2e728ce88125/Triceratops_20M-150k-2048-medium.glb
- 本地文件：`triceratops.glb`，约 3.22 MB，官方 150k 面网页版本。
- 馆方媒体页面明确表示公有领域，可以复制、修改及分发。归属：Smithsonian Institution / National Museum of Natural History / Digitization Program Office。
- 馆方介绍：https://3d-api.si.edu/content/document/3d_package:d8c623be-4ebc-11ea-b77f-2e728ce88125/articles/new-article-uTRGn3tMSDKh-0.html
- 本版展示原始低伏装架姿态，不重新摆成站立姿态；该展陈骨架包含复制、组合材料，不能表述成全套原生化石。

## 霸王龙

- 名称：Tyrannosaurus rex，USNM PAL 555000。
- 馆方原场景：https://www.si.edu/object/3d/tyrannosaurus-and-triceratops:d8c62d28-4ebc-11ea-b77f-2e728ce88125
- 可读的馆方使用条件：https://access.si.edu/edan-record/3d_package:d8c62d28-4ebc-11ea-b77f-2e728ce88125
- **使用条件：限非商业、教育及个人用途。该 3D 文件没有按 CC0 标注。元数据的 CC0 不等于模型文件的许可。**
- 官方场景清单：https://3d-api.si.edu/content/document/3d_package:d8c62d28-4ebc-11ea-b77f-2e728ce88125/document.json
- 文件基址同上，四个组件为 `t-rex-p1-75k-1024-web-low.glb` 到 `t-rex-p4-75k-1024-web-low.glb`；本地分别保存为 `trex-p1.glb` 到 `trex-p4.glb`。
- 四组件保留共同坐标拼合为霸王龙；没有把原场景中的三角龙混入霸王龙模型。
- 当前用于非商业教育浏览原型。若后续用途超出该条件，需要另行获得许可或换用允许相应用途的模型；不能把整个发布包的全部素材统一声明为 CC0。

## 比例处理

两份官方清单的 `models[].units` 均为 `m`。霸王龙外层 Voyager 场景标记为 `cm`，但本版读取的是单位为米的 GLB 组件，未额外乘以 100。各组件先组装，再施加馆方 Z-up 到网页 Y-up 的刚性方向变换；仅平移归零和旋转布展，模型缩放保持 1。

实际载入后测得的姿态包围盒（长轴 × 高 × 横向）：

- 霸王龙：9.42 × 3.58 × 4.47 m。
- 三角龙：5.88 × 1.68 × 2.81 m。

这些数值是当前骨架姿态所占空间，**不是生物体长、身高的权威估计**。地台刻度间隔 1 m。小娜、小鸣按游戏身高 1.65 m、1.75 m 缩放；北极狐阿雪是卡通角色，显示高度约 0.95 m，不作为真实北极狐的测量参照。展馆建筑尺寸仍为主题化估测。

所有文件保持下载字节不变。SHA-256 和 glTF 校验记录见源码项目 `reports/shanghai-hall/specimen-validation.json`。压缩几何由随项目发布的 Three.js Draco 解码器在浏览器中解码，不依赖第三方 CDN。


新增 8 组 AI 外形复原模型的文件、展示尺度、CC0 许可与区分说明见 [ANIMAL-SOURCES.md](ANIMAL-SOURCES.md)。这些模型不是馆方扫描；本文件中的史密森使用条件不受影响。
