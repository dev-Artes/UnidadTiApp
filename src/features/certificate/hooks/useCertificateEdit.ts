import { useEffect, useState } from "react"
import { useSoftware } from "../../software/hooks/useSoftware"
import { getBrands, getDevices } from "../../../services"
import type { Brand, Device } from "../../../types/entidades"

export const useCertificateEdit = () => {
    const { softwareList: availableSoftware } = useSoftware()
    const [brands, setBrands] = useState<Brand[]>([])
    const [devices, setDevices] = useState<Device[]>([])

    useEffect(() => {
        Promise.all([getBrands(), getDevices()]).then(([brandsData, devicesData]) => {
            setBrands(brandsData)
            setDevices(devicesData)
        })
    }, [])

    return { brands, devices, availableSoftware }
}
