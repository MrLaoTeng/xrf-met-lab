# 数据来源与约定

核对日期 2026-12-16。以下采用 NIST X-ray Transition Energies 的 Direct Experimental 列，原表 eV 除以 1000，按界面需要舍入。下表单位为 keV。Kβ 取 KM₃ 代表峰，忽略精细结构。无数据不自动外推。

|元素与来源|K edge|KL₃|KL₂|KM₃|
|---|---:|---:|---:|---:|
|[Si](https://physics.nist.gov/cgi-bin/XrayTrans/search.pl?element=Si&lower=&units=eV&upper=)|1.84005|1.739985|1.739394|1.83596|
|[Ti](https://physics.nist.gov/cgi-bin/XrayTrans/search.pl?element=Ti&lower=&units=eV&upper=)|4.96458|4.510899|4.504920|4.931827|
|[Cu](https://physics.nist.gov/cgi-bin/XrayTrans/search.pl?element=Cu&lower=&units=eV&upper=)|8.980476|8.047823|8.027842|8.905413|

延伸阅读包括 [NIST 光子衰减](https://physics.nist.gov/PhysRefData/XrayMassCoef/chap2.html)、[NIST 泊松分布](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm)。程序未使用 XCOM 截面数据。所有响应系数、强度比、密度及样品情景均作为教学设定，不能视作 NIST 的标定结果。
