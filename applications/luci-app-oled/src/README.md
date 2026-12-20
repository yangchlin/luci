# 用于 BeagleBone 的 SSD1306 OLED 显示驱动

这是一个与 BeagleBone 完全兼容的 SSD1306 OLED 显示库。

该库包含 3 个组件：
1. I2C 组件，用于实现 BeagleBone 与显示器之间的通信。
2. 控制组件，用于发送 I2C 命令来配置和控制显示器。
3. 图形组件，用于绘制几何图形、位图、文本、字符、表情符号和数字。

作者：Vinay Divakar

参考：
1. https://github.com/adafruit/Adafruit_SSD1306
2. https://github.com/adafruit/Adafruit-GFX-Library

YouTube 演示：https://youtu.be/sDKf6zW6Pyg

MIT 许可证，详情请查看 LICENSE 文件。

本库使用 C 语言编写。要使用它，只需将 I2C 和 SSD1306 库包含到你的项目中。

祝你使用愉快 :)
