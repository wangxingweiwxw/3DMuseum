# 山西馆十组立体参考模型

制作日期：2026-12-10。

本目录十个 GLB 为本项目根据用户提供的活动展品照片，以 Three.js 几何体、曲线与合并网格编写的立体参考模型。不是山西博物院提供的模型或馆藏扫描，也不是摄影测量成果。未下载第三方模型，未把照片贴在平面上充当立体器物。

## 参考与对应关系

| 展品 | GLB | 首选照片（原素材编号） |
| --- | --- | --- |
| 晋侯鸟尊 | jin-bird-zun.glb | shanxi-3-4.jpg |
| 侯马盟书 | houma-oath-tablets.glb | shanxi-0-0.jpg |
| 刖人守囿车 | gatekeeper-wagon.glb | shanxi-1-2.jpg |
| 吃饼骑驼俑 | camel-and-rider.glb | shanxi-2-0.jpg |
| 晋公盘 | jin-gong-pan.glb | shanxi-4-0.jpg |
| 木板漆画 | painted-lacquer-screen.glb | shanxi-5-1.jpg |
| 董明墓戏俑 | dongming-opera-stage.glb | shanxi-6-4.jpg |
| 虞弘墓石椁 | yuhong-stone-chamber.glb | shanxi-7-1.jpg |
| 鸮卣 | owl-you-vessel.glb | shanxi-8-2.jpg |
| 龙形觥 | dragon-gong-vessel.glb | shanxi-9-2.jpg |

照片位于上一级目录，仍使用原活动素材；图片及馆方说明的权利与使用范围遵循原活动授权，不因制作模型而改变。模型材质为程序生成的颜色与粗糙度，没有嵌入照片纹理。

## 建模与说明边界

重点保留可从活动照片辨识的形态结构，例如鸟尊的回首鸟头、小鸟盖钮与卷尾，守囿车的车轮和鸟饰，盘内动物群，五人戏台与石椁柱廊。纹饰、浮雕、人物、背面与不可见部分均作概括表现。侯马盟书的表面笔画不是古文字释文；漆画人物不是原画摹本。

活动照片说明牌注明木板漆画展出件为复制件、董明墓戏台及杂剧俑为仿制品，石椁部分构件为仿制件；相应介绍保留了这些区别。

模型采用 Y 轴朝上、底部中心为原点。为适应游戏展柜，各模型独立缩放，包围盒不超过宽 2.85、深 2.05、高 2.45 个场景单位。这些数值不是文物实际尺寸，也不能用于跨展品的实物大小比较。馆内柜位属于主题关联安排，不代表真实展位。

## 可编辑源文件与校验

源码项目中的 `tools/shanxi-artifact-geometry.mjs` 保留逐件建模参数；`tools/build-shanxi-artifacts.mjs` 导出二进制 glTF 并调用 glTF Validator 校验。`assets/js/shanxi-artifact-data.mjs` 维护逐件介绍、观察重点与首选照片。

重新生成命令：`node tools/build-shanxi-artifacts.mjs`。

同目录 `manifest.json` 记录每个模型的文件哈希、字节数、网格数、三角面数、展示包围盒、参考照片哈希和格式校验结果。网页近距离照片和详细介绍独立于 GLB；离开展品后照片卡收起。
