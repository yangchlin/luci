# LMO - Lua Machine Objects

最新版本请参见 [在线 wiki](https://github.com/openwrt/luci/wiki/LMO)。

LMO 是一种简单的二进制格式，用于将语言字符串打包成更高效的形式。
尽管它适合存储任何类型的键值表，但目前仅用于 LuCI 基于 \*.po 的翻译系统。
缩写 “LMO” 代表 “Lua Machine Objects”，命名风格仿照 GNU gettext 的 \*.mo 格式。

## 格式规范

一个 LMO 文件分为两部分：负载（payload）和索引查找表（index lookup table）。
文件的所有段都按 4 字节对齐，以便于读取和处理该格式。
只使用无符号 32 位整数，并以网络字节序存储，因此实现必须使用 htonl() 才能正确读取。

结构：

	<file:
	  <payload:
	    <entry #1: 4 字节对齐的数据>
	
	    <entry #2: 4 字节对齐的数据>
	
	    ...
	
	    <entry #N: 4 字节对齐的数据>
	  >
	
	  <index table:
	    <entry #1:
	      <uint32_t: 第一个键的哈希>
	      <uint32_t: 第一个值的哈希>
	      <uint32_t: 第一个值的文件偏移量>
	      <uint32_t: 第一个值的长度>
	    >
	
	    <entry #2:
	      <uint32_t: 第二个键的哈希>
	      <uint32_t: 第二个值的哈希>
	      <uint32_t: 第二个值的文件偏移量>
	      <uint32_t: 第二个值的长度>
	    >
	
	    ...
	
	    <entry #N:
	      <uint32_t: 第 N 个键的哈希>
	      <uint32_t: 第 N 个值的哈希>
	      <uint32_t: 第 N 个值的文件偏移量>
	      <uint32_t: 第 N 个值的长度>
	    >
	  >
	
	  <uint32_t: 索引表起始位置的偏移量>
	>
	


## 处理流程

为了处理 LMO 文件，实现需要执行以下步骤：

### 读取索引

1. 定位并打开归档文件
2. 定位到文件末尾 - 4 字节（sizeof(uint32_t)）
3. 读取 32 位索引偏移量，并从网络字节序转换为主机字节序
4. 定位到索引偏移量处，计算索引长度：filesize - index offset - 4
5. 为索引表条目初始化一个链表
6. 读取每个索引条目，直到达到索引长度；每一步读取 4 * uint32_t 并进行字节序转换
7. 定位到文件开头

### 读取条目

1. 计算条目键值的无符号 32 位哈希（参见下文“哈希函数”一节）
2. 获取归档文件索引
3. 遍历索引链表，对每个条目执行以下步骤：
   1. 将条目的哈希值与步骤 1 计算出的哈希值进行比较
   2. 如果哈希值相等，继续执行步骤 4
   3. 选择下一个条目，并从步骤 3.1 重复
4. 定位到所选条目中指定的文件偏移量
5. 按条目长度指定的字节数读取到缓冲区
6. 返回缓冲区的值

## 哈希函数

当前的 LuCI-LMO 实现使用 “Super Fast Hash” 函数，该函数由其原作者慷慨地放入公有领域。详情请参见 http://www.azillionmonkeys.com/qed/hash.html。下面是该函数的 C 语言实现：

```c
#if (defined(__GNUC__) && defined(__i386__))
#define sfh_get16(d) (*((const uint16_t *) (d)))
#else
#define sfh_get16(d) ((((uint32_t)(((const uint8_t *)(d))[1])) << 8)\
					   +(uint32_t)(((const uint8_t *)(d))[0]) )
#endif

uint32_t sfh_hash(const char * data, int len)
{
	uint32_t hash = len, tmp;
	int rem;

	if (len <= 0 || data == NULL) return 0;

	rem = len & 3;
	len >>= 2;

	/* 主循环 */
	for (;len > 0; len--) {
		hash  += sfh_get16(data);
		tmp    = (sfh_get16(data+2) << 11) ^ hash;
		hash   = (hash << 16) ^ tmp;
		data  += 2*sizeof(uint16_t);
		hash  += hash >> 11;
	}

	/* 处理末尾情况 */
	switch (rem) {
		case 3: hash += sfh_get16(data);
			hash ^= hash << 16;
			hash ^= data[sizeof(uint16_t)] << 18;
			hash += hash >> 11;
			break;
		case 2: hash += sfh_get16(data);
			hash ^= hash << 11;
			hash += hash >> 17;
			break;
		case 1: hash += *data;
			hash ^= hash << 10;
			hash += hash >> 1;
	}

	/* 强制最后 127 位产生“雪崩效应” */
	hash ^= hash << 3;
	hash += hash >> 5;
	hash ^= hash << 4;
	hash += hash >> 17;
	hash ^= hash << 25;
	hash += hash >> 6;

	return hash;
}
```

## 参考实现

参考实现可以在这里找到：
https://github.com/openwrt/luci/blob/master/modules/luci-lua-runtime/src/template_lmo.c

`po2lmo.c` 可执行文件实现了将 `*.po` 转换为 `*.lmo` 的转换工具。
lmo 的 Lua 绑定定义在 `template_lualib.c` 及其相关头文件中。
