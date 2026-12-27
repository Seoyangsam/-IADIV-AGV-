行知 IADIV  |  AGV-2A 三维拆装与故障处置

使用方法
直接用桌面版 Chrome 或 Edge 打开 AGV-Sculta.html。模型、照片、Three.js 和中英文 OCR 已内置，可断网使用。无需安装 Sculta、Python 或 Node.js 来播放动画。须启用 WebGL。不能显示三维画面时，将自动显示相应实物图。
如需通过 localhost 访问，在解压后的目录里运行下列命令之一。
  Windows       py start.py
  macOS/Linux   python3 start.py
使用 Python 3.8 及以上版本，无需安装第三方包。若浏览器未自动打开，访问终端显示的地址。默认仅监听 127.0.0.1 的 8765 端口，若端口被占用会改用空闲端口。按 Ctrl+C 退出。

课堂操作
1. 选择“分层”识别车体四层。选择“主控层 · SSD”查看安装在层板上的主机，选择“底盘层 · 动力电池”查看电池、开关和充电口。
2. 点击“三维拆装实训”，选择“动力电池”或“主机 SSD”。分析页和实施页也可以直接进入。点击“播放”，左右方向键切换步骤，拖动进度条定位。两段均为 8 步，每段按 1 倍速约 56 秒。可选 0.5、1 或 1.5 倍速。勾选“逐步暂停”后，点击“继续”进入下一步。
3. 拖动三维模型旋转，滚动鼠标缩放。点击“视角”恢复该步骤的默认镜头。点击“实物对照”中的缩略图放大照片，按左右方向键切换。按 Esc 先关闭照片，再退出实训。退出后保留工作台上的当前任务。
4. 讲解电池时可在第 3 步暂停，请同学分别查看铭牌和线束照片，辨认电池型号、两条引线的出口和接口外形。讲解 SSD 时在第 4 步暂停，请同学先指出左侧插槽、右侧固定螺钉与旁边的细线，再对比主板上的黄色纽扣电池。
5. 绿色“新件”或 NEW 标记区分新旧部件。两段动画独立播放，重新进入时从整车开始。分层、镜头切换和部件悬空是为了看清结构，时间轴不代表实机工时。动画不替代操作确认，也不会勾选实施或复测清单。

实机边界
• 本项目为照片重建的教学模型，未获得该车的实测尺寸、安装图、厂商维修手册或现场能源隔离方案。开课前请由负责设备的授权人员对照实车，核实支承方法、固定件、插头用途、断开顺序、线束走向和允许的检修路径。未经核验时，仅用于辨认部件及讲解动作。
• IMG_9362 展示电池背标，IMG_9363 展示底盘魔术贴，IMG_9364 展示电池黑线与面板充电口引线的对接位置。电池由魔术贴固定。接头、走线和拆装路径按照片估算，实机兼容性须由授权人员核验。
• 主机依照照片中 T6-N100 的底盖和接口绘制。主板参考 IMG_9331，盘体为致态 PC005 Active 512 GB NVMe M.2。演示视角下插槽位于左侧，固定螺钉在右侧。具体接口方向、允许角度及紧固要求按本机手册核验。更换前须有可用备份或恢复方案，替换系统盘后还要恢复程序与调度配置并完成验证。
• 学生使用本页观察和复述。实机必须由授权人员遵循设备手册和现场规程，完成停机、隔离、防止意外启动及验证。电池端子仍可能带电。主机拆装须落实防静电措施。复装和受控复测完成并获准后才可恢复任务。

原有 IADIV 流程
I  定位问题　上报设备异常，添加屏幕照片或随附的 OCR-test.png 和故障描述。
A  分析问题　核对本地 OCR 结果，查看预设案例。照片无法证明电池或 SSD 已经损坏。
D  讨论方案　填写四个不同的姓名或编号、时长、团队及场景，生成分工表。
I  实施方案　进入对应实训，按分工逐项确认。发现异常应暂停并重新讨论。
V  验证方案　完成演练核对并打印或保存为 PDF。刷新或重置会清除本次记录。

可用的讨论指令
团队配置：主管1名、安全监护员1名、设备操作员1名、技术检测员1名；故障场景：领克汽车车间总装线AGV硬件故障排查。请提供人员分工建议、安全操作规范及节奏安排。

该页延续原工作台的本地规则和预设案例。未接入车辆遥测，无车辆控制功能，不向他人推送分工。用于演练的状态和结论不能作为实车换件或复工依据。托盘在网页模型和实物对照窗口中显示为 AGV，原图文件未改动。照片包含原始设备标识，整个页面及压缩包均应按内部教学资料保管。

编辑与构建
assets/AGV-2A.glb 和 Battery18650.glb 为 Sculta 导出的静态装配场景，前者含四层车体及内部零件，后者为同一电池展开线束的独立模型，仅供建模参考。动态标注、部件文字、爆炸图、运动轨迹、镜头和替换件由网页渲染。单独打开 GLB 不会自动播放动画。
source/AGV-2A.sculta 与 Battery18650.sculta 为可编辑建模源文件。source/design.py 是参数生成器。source/scene.js 控制分组、位姿与标注，lessons.js 管理中文文案及图号，main.js 控制播放和照片，base.html 保留了原始 IADIV 工作台及 OCR。
开发环境可使用 Node.js 22 或 24、npm、Python 3.10 及以上版本。进入本目录，只在首次安装构建依赖时需要网络。
  npm ci
  python3 source/build.py
Windows 可用 py source/build.py。完整构建会从 design.py 重新生成两份 .sculta 并覆盖输出。若直接修改 .sculta，先用本地 Sculta 导出对应 GLB，再跳过模型生成重新打包网页。
  npx --no-install sculta eval --strict --unit mm --scene --out assets/AGV-2A.glb source/AGV-2A.sculta
  npx --no-install sculta eval --strict --unit mm --scene --out assets/Battery18650.glb source/Battery18650.sculta
  SKIP_MESH=1 python3 source/build.py
Windows PowerShell 请先执行 $env:SKIP_MESH="1" 再单独执行 py source/build.py。若日后需要完整构建，先执行 Remove-Item Env:SKIP_MESH。
构建日志在 source/sculta-build.txt。网格检查只验证单件几何，不验证装配公差、动作间隙、电路或真实维修可行性。

工具与一般资料
Sculta 0.5.1  https://github.com/wrong-nebula/sculta
Three.js r160  https://threejs.org/   许可见 source/THREE-LICENSE.txt
下列资料仅用于通用安全与 M.2 结构参考，不是本车或本主机的维修手册。
https://www.osha.gov/etools/hospitals/facilities-management/lockout-tagout
https://www.osha.gov/sites/default/files/publications/SHIB011819.pdf
https://download.semiconductor.samsung.com/resources/software-resources/Samsung_SSD_Installation_Guide_10140207119409.pdf