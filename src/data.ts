import { HardwareOption, PartItem, InstallStep, AppTemplate } from "./types";

export const HARDWARE_OPTIONS: HardwareOption[] = [
  {
    id: "hp-elitedesk",
    name: "HP EliteDesk 800 G3 Mini / Dell Micro (Reacondicionado)",
    cpu: "Intel Core i5-6500T (4 Cores / 4 Threads, 2.5 GHz, 35W TDP)",
    ram: "8 GB DDR4 (Expandible a 32 GB)",
    storage: "256 GB NVMe SSD",
    basePrice: 65,
    description: "La reina indiscutible de los Home Labs económicos. Es una PC x86 real de bajo consumo, extremadamente silenciosa, compacta y con gran capacidad de expansión para RAM y almacenamiento adicional.",
    pros: [
      "Arquitectura x86 (100% de compatibilidad con Docker y Proxmox)",
      "Bajísimo consumo eléctrico en reposo (~6W - 9W)",
      "Soporta expansión a 32GB o 64GB de RAM",
      "Puerto M.2 NVMe ultra rápido + ranura SATA de 2.5\""
    ],
    cons: [
      "Se compra usada/reacondicionada (puede no incluir Wifi/Bluetooth)",
      "Limitada a una sola tarjeta de red integrada de 1Gbps"
    ],
    specs: {
      cores: 4,
      powerUsage: "6W - 35W",
      expandability: "Excelente (Dual RAM, M.2 + SATA)"
    }
  },
  {
    id: "raspberry-pi-4",
    name: "Raspberry Pi 4 Model B (4GB RAM Starter Kit)",
    cpu: "Broadcom BCM2711 ARM Cortex-A72 (4 Cores, 1.5 GHz)",
    ram: "4 GB LPDDR4 (No expandible)",
    storage: "Requiere MicroSD (64GB incluida en kit)",
    basePrice: 55,
    description: "La placa SBC de referencia mundial. Perfecta para quienes buscan el menor consumo eléctrico posible y un tamaño minúsculo, aunque con limitaciones de expansión y compatibilidad debido a su arquitectura ARM.",
    pros: [
      "Consumo eléctrico insignificante (~3W - 5W)",
      "Completamente silenciosa (refrigeración pasiva)",
      "Pines GPIO para experimentación de hardware electrónica",
      "Soporte de comunidad gigantesco"
    ],
    cons: [
      "Arquitectura ARM64 (algunos contenedores Docker antiguos no son compatibles)",
      "RAM soldada (imposible de expandir)",
      "La tarjeta SD puede dañarse con escrituras frecuentes (se recomienda SSD por USB)"
    ],
    specs: {
      cores: 4,
      powerUsage: "2W - 7W",
      expandability: "Limitada (Solo USB / Tarjeta SD)"
    }
  },
  {
    id: "lenovo-sff",
    name: "Lenovo ThinkCentre M900 SFF (Formato Pequeño)",
    cpu: "Intel Core i5-6500 (4 Cores / 4 Threads, 3.2 GHz, 65W TDP)",
    ram: "8 GB DDR4 (Expandible a 64 GB)",
    storage: "500 GB HDD 7200 RPM",
    basePrice: 50,
    description: "Una computadora de escritorio empresarial en formato de chasis pequeño (Small Form Factor). Es más grande y consume un poco más de energía que la Mini PC, pero ofrece ranuras PCIe completas para tarjetas de red y múltiples bahías de discos de 3.5\".",
    pros: [
      "Múltiples bahías SATA internas para armar un NAS barato",
      "Ranuras PCIe disponibles para añadir tarjetas de red multi-puerto (ideal para routers/firewalls)",
      "CPU de escritorio con frecuencias de reloj más altas",
      "Fácil mantenimiento y reemplazo de fuente de poder estándar"
    ],
    cons: [
      "Consumo eléctrico mayor en reposo (~12W - 18W)",
      "Chasis más grande que ocupa espacio",
      "El disco mecánico incluido (HDD) es lento para virtualizar (se recomienda SSD)"
    ],
    specs: {
      cores: 4,
      powerUsage: "12W - 65W",
      expandability: "Sobresaliente (PCIe, múltiples bahías SATA, 4x RAM slots)"
    }
  }
];

export const UPGRADE_PARTS: PartItem[] = [
  {
    id: "ram-8gb",
    name: "Módulo RAM 8GB DDR4 SODIMM",
    category: "ram",
    price: 15,
    description: "Duplica la RAM de tu HP EliteDesk a 16GB. Crucial para correr múltiples máquinas virtuales o LXC simultáneamente en Proxmox.",
    compatibleWith: ["hp-elitedesk", "lenovo-sff"]
  },
  {
    id: "ram-16gb",
    name: "Módulo RAM 16GB DDR4 (Para SFF)",
    category: "ram",
    price: 28,
    description: "Expande la RAM de tu PC de escritorio Lenovo para virtualizar laboratorios pesados sin restricciones de memoria.",
    compatibleWith: ["lenovo-sff"]
  },
  {
    id: "ssd-512gb",
    name: "SSD SATA III Kingston A400 480GB/512GB",
    category: "storage",
    price: 25,
    description: "Reemplaza el disco lento mecánico en el SFF o añade espacio rápido secundario. Los SSDs aceleran drásticamente el inicio de tus contenedores Docker.",
    compatibleWith: ["hp-elitedesk", "lenovo-sff"]
  },
  {
    id: "hdd-1tb",
    name: "Disco Duro SATA 1TB (Refurbished/Pull)",
    category: "storage",
    price: 20,
    description: "Almacenamiento masivo para tus películas en Jellyfin o copias de seguridad de Nextcloud. Ideal para las bahías del Lenovo SFF.",
    compatibleWith: ["lenovo-sff", "hp-elitedesk"]
  },
  {
    id: "ethernet-cat6",
    name: "Cable Ethernet Cat6 (3 Metros)",
    category: "connectivity",
    price: 5,
    description: "Un cable de red blindado de calidad es OBLIGATORIO para tu servidor de Home Lab. Evita usar Wi-Fi para garantizar estabilidad y velocidad gigabit sin latencia.",
    compatibleWith: ["all"]
  },
  {
    id: "usb-installer",
    name: "Pendrive USB 3.0 de 64GB (Instalador)",
    category: "peripheral",
    price: 7,
    description: "Memoria USB de alta velocidad para quemar las imágenes ISO de Proxmox o Ubuntu Server usando Ventoy o Rufus.",
    compatibleWith: ["all"]
  },
  {
    id: "sd-card-high",
    name: "Tarjeta MicroSD SanDisk Max Endurance 128GB",
    category: "storage",
    price: 18,
    description: "Tarjeta de memoria diseñada para alta resistencia a ciclos continuos de escritura, previniendo fallos del sistema operativo en tu Raspberry Pi.",
    compatibleWith: ["raspberry-pi-4"]
  },
  {
    id: "power-strip",
    name: "Regleta Multitoma con Protección de Sobretensión",
    category: "peripheral",
    price: 12,
    description: "Protege tu hardware de Home Lab contra fluctuaciones de energía eléctrica. Un corte abrupto puede corromper las bases de datos de tus servicios.",
    compatibleWith: ["all"]
  }
];

export const INSTALL_STEPS: InstallStep[] = [
  {
    id: "step-1",
    phase: "preparacion",
    phaseTitle: "Fase 1: Preparación",
    title: "1. Descargar el Sistema Operativo (ISO)",
    description: "El primer paso consiste en descargar el sistema operativo que dará vida a tu Home Lab. Tienes dos caminos principales dependiendo de tu enfoque:",
    details: [
      "Camino A: Proxmox VE (Recomendado para PC x86). Es un hipervisor tipo 1 (bare-metal) basado en Debian que te permite crear máquinas virtuales y contenedores ligeros (LXC) de forma nativa desde una interfaz web espectacular.",
      "Camino B: Ubuntu Server / Debian Linux (Para Raspberry Pi o enfoque Docker puro). Ideal si solo quieres una terminal estable, liviana y directa para instalar Docker.",
      "Visita la web oficial de Proxmox (proxmox.com) o Ubuntu (ubuntu.com) y descarga el archivo con extensión .ISO a tu computadora actual."
    ],
    proTip: "Proxmox VE es completamente gratuito para uso personal. Aunque muestra un cartel de 'Sin suscripción válida' al iniciar sesión, se puede omitir o desactivar fácilmente."
  },
  {
    id: "step-2",
    phase: "preparacion",
    phaseTitle: "Fase 1: Preparación",
    title: "2. Crear la Memoria USB de Instalación",
    description: "Para transferir la ISO descargada a tu PC de Home Lab, debes convertir un pendrive USB ordinario en un medio de arranque ('booteable').",
    details: [
      "Herramienta recomendada: Ventoy. Es la mejor utilidad moderna: la instalas en tu USB una sola vez y luego solo tienes que arrastrar y soltar tus archivos ISO dentro de la memoria USB.",
      "Herramienta alternativa: Rufus (Windows) o BalenaEtcher (Mac/Linux). Selecciona tu memoria USB, selecciona la ISO de Proxmox y presiona 'Escribir / Flash'.",
      "ADVERTENCIA: Este proceso borrará por completo la información que tengas en el pendrive USB."
    ],
    codeBlock: "# Si estás en Linux, también puedes usar el comando 'dd' directamente:\nsudo dd bs=4M if=proxmox-ve_8.1-1.iso of=/dev/sdX status=progress && sync",
    codeLanguage: "bash",
    proTip: "Con Ventoy puedes guardar múltiples ISOs en el mismo pendrive (por ejemplo, Proxmox, Ubuntu Server, Windows 10, TrueNAS). Al arrancar la PC, verás un menú para elegir cuál instalar."
  },
  {
    id: "step-3",
    phase: "preparacion",
    phaseTitle: "Fase 1: Preparación",
    title: "3. Configurar la BIOS de tu PC de Home Lab",
    description: "Antes de instalar, debemos cambiar un par de ajustes vitales en la BIOS de la computadora reacondicionada para habilitar la virtualización y el encendido automático.",
    details: [
      "Enciende tu PC de Home Lab y presiona repetidamente la tecla de acceso a la BIOS (suele ser F2, F10, F12, o Supr/Del según la marca: HP usa F10, Lenovo usa F1 o Enter).",
      "Activa la Virtualización de CPU: Busca una opción llamada 'Intel Virtualization Technology', 'Intel VT-x', 'AMD-V' o 'SVM Mode' y ponla en 'Enabled' (Habilitado). ¡Sin esto no podrás virtualizar!",
      "Activa el Auto-Encendido: Busca el apartado de energía ('Power Management' o similar) y configura la opción 'After Power Loss' / 'Restore on AC Power Loss' en 'Power On' o 'Last State'. Esto hará que la PC se encienda sola tras un apagón eléctrico.",
      "Desactiva Secure Boot (Arranque Seguro) si te genera problemas al intentar bootear desde el USB.",
      "Guarda los cambios y apaga la PC (F10 -> Save and Exit)."
    ],
    proTip: "Si vas a dejar tu Home Lab en un clóset o rincón sin monitor, busca la opción en la BIOS llamada 'Bypass F1 warning on keyboard missing' para que la PC arranque perfectamente sin teclado conectado."
  },
  {
    id: "step-4",
    phase: "instalacion",
    phaseTitle: "Fase 2: Instalación del SO (Proxmox VE)",
    title: "4. Instalar Proxmox VE",
    description: "Llegó el momento. Conecta tu memoria USB booteable y tu cable Ethernet (¡vital!) a la PC de tu Home Lab, enciéndela y presiona el menú de selección de arranque rápido (suele ser F9 en HP, F12 en Lenovo/Dell). Selecciona tu USB.",
    details: [
      "Selecciona 'Install Proxmox VE (Graphical)' en el menú de inicio.",
      "Acepta los términos de licencia (EULA).",
      "Selecciona el disco de instalación: Asegúrate de elegir tu SSD rápido (por ejemplo: /dev/nvme0n1 o /dev/sda).",
      "Configura tu País, Zona Horaria y Distribución de Teclado.",
      "Establece una contraseña de administrador (usuario 'root') robusta y tu dirección de correo electrónico.",
      "Configuración de red (CRUCIAL): Proxmox requiere una dirección IP fija (estática). Completa los campos con cuidado:\n  - Management Interface: Tu tarjeta de red cableada (en01 o similar)\n  - Hostname: Un nombre de dominio local (ej: homelab.local)\n  - IP Address: La dirección estática que le darás a tu servidor (ej: 192.168.1.100)\n  - Gateway (Puerta de enlace): La IP de tu router (ej: 192.168.1.1)\n  - DNS Server: Generalmente la misma IP del router (192.168.1.1) o uno público (1.1.1.1 / 8.8.8.8)",
      "Haz clic en Install. Tardará unos 5 a 10 minutos. Al terminar, la PC se reiniciará y podrás retirar el USB."
    ],
    proTip: "Escribe en un papel la dirección IP y el puerto que te muestra Proxmox al finalizar la instalación. Se verá algo como: https://192.168.1.100:8006/"
  },
  {
    id: "step-5",
    phase: "instalacion",
    phaseTitle: "Fase 2: Instalación del SO (Proxmox VE)",
    title: "5. Primer Ingreso a la Consola Web de Proxmox",
    description: "Una vez completada la instalación, tu Home Lab se gestiona de forma remota. No necesitas dejarle un monitor ni teclado conectados.",
    details: [
      "Ve a tu computadora personal principal (asegúrate de estar conectado a la misma red local o Wi-Fi de tu casa).",
      "Abre el navegador web (Chrome, Firefox, Edge) e introduce la dirección IP exacta que anotaste, usando obligatoriamente HTTPS y el puerto 8006 (ejemplo: https://192.168.1.100:8006).",
      "Te aparecerá una pantalla de advertencia: 'La conexión no es privada' o 'Riesgo potencial de seguridad'. Esto es NORMAL porque tu servidor genera su propio certificado SSL local autofirmado. Haz clic en 'Configuración Avanzada' -> 'Acceder a IP (no seguro)'.",
      "Inicia sesión:\n  - Usuario: root\n  - Contraseña: La que creaste durante la instalación\n  - Realm: Linux PAM standard authentication",
      "¡Felicidades! Ya estás dentro del centro de control de tu nuevo Home Lab de $100."
    ],
    proTip: "Para optimizar el uso de repositorios gratuitos de Proxmox, puedes ejecutar un script post-instalación de la comunidad ejecutando un simple comando en la terminal de Proxmox (Shell) para remover los avisos de suscripción y activar los repositorios 'No-Subscription'."
  },
  {
    id: "step-6",
    phase: "redes",
    phaseTitle: "Fase 3: Configuración de Red Local",
    title: "6. Asegurar la IP en tu Router (DHCP Reservation)",
    description: "Aunque configuraste una IP estática en Proxmox, tu router hogareño podría intentar asignarle esa misma dirección IP a otro dispositivo (como tu celular o Smart TV) generando un conflicto de red. Debemos prevenir esto.",
    details: [
      "Ingresa a la página de configuración de tu router doméstico (suele ser http://192.168.1.1 o http://192.168.1.254. La contraseña suele estar en una etiqueta adhesiva debajo de tu router físico).",
      "Busca la pestaña de 'Configuración de Red Local', 'DHCP Server', 'DHCP Static Lease' o 'IP Reservation'.",
      "Busca la dirección MAC de tu Home Lab (la verás en la lista de dispositivos conectados con el nombre de Proxmox o el fabricante de la PC).",
      "Crea una regla para 'reservar' la dirección IP que elegiste (ejemplo: 192.168.1.100) asociada a la dirección MAC de la PC de tu servidor.",
      "De esta manera, el router sabrá que esa dirección IP es sagrada y exclusiva para tu Home Lab."
    ],
    proTip: "Si tu router es muy básico y no tiene esta función, la mejor alternativa es configurar el rango DHCP de tu router de la .2 a la .99, y usar a partir de la .100 para tus servidores IP estáticos asignados manualmente."
  },
  {
    id: "step-7",
    phase: "redes",
    phaseTitle: "Fase 3: Configuración de Red Local",
    title: "7. Acceso Remoto Seguro sin abrir puertos (VPN)",
    description: "¿Quieres ingresar a tus archivos de Nextcloud o reproducir tus series de Jellyfin cuando estás de viaje o en la universidad? NUNCA abras puertos directamente en tu router (port forwarding), es extremadamente inseguro. Usa una red privada virtual de confianza.",
    details: [
      "Herramienta recomendada: Tailscale (basado en WireGuard). Es un servicio de red en malla zero-config gratuito para uso personal hasta con 100 dispositivos.",
      "Puedes instalar Tailscale directamente en Proxmox o dentro de tus contenedores LXC.",
      "Una vez configurado, tu servidor Home Lab recibirá una IP virtual privada única de Tailscale (por ejemplo, 100.x.y.z).",
      "Instala la aplicación de Tailscale en tu celular y en tu laptop. Conéctate, ¡y listo! Podrás acceder a tu Home Lab desde cualquier parte del mundo de forma encriptada, segura y súper rápida."
    ],
    codeBlock: "# Comando de instalación rápida de Tailscale en Linux:\ncurl -fsSL https://tailscale.com/install.sh | sh\n\n# Luego inicia sesión para vincular el servidor a tu cuenta:\nsudo tailscale up",
    codeLanguage: "bash",
    proTip: "Tailscale tiene una característica espectacular llamada 'Funnel' que te permite exponer de forma controlada y segura un solo servicio web al internet público para compartirlo con amigos, sin abrir puertos en tu router."
  },
  {
    id: "step-8",
    phase: "servicios",
    phaseTitle: "Fase 4: El Motor de Aplicaciones (Docker)",
    title: "8. Configurar Contenedores Docker en Proxmox",
    description: "Proxmox brilla al virtualizar, pero la forma más eficiente y moderna de correr aplicaciones como Jellyfin o Pi-hole es a través de Docker en contenedores hiper-ligeros.",
    details: [
      "En tu panel de Proxmox, crea un nuevo contenedor ligero LXC de Debian 12 (descargando previamente la plantilla desde el menú de almacenamiento 'local' -> 'Templates').",
      "Asígnales recursos modestos a este contenedor LXC (con 2 Cores de CPU, 2 GB de RAM y 20 GB de disco es más que suficiente para empezar).",
      "Una vez creado el LXC de Debian, inicia sesión en su consola e instala Docker y Docker Compose usando el repositorio oficial."
    ],
    codeBlock: "# Actualiza el sistema LXC\napt update && apt upgrade -y\n\n# Instala prerrequisitos básicos\napt install -y curl gnupg ca-certificates\n\n# Descarga e instala Docker de forma automatizada y segura\ncurl -fsSL https://get.docker.com -o get-docker.sh\nsh get-docker.sh\n\n# Verifica que Docker y Docker Compose estén corriendo correctamente\ndocker --version && docker compose version",
    codeLanguage: "bash",
    proTip: "Al crear el contenedor LXC en Proxmox, asegúrate de marcar la casilla 'Unprivileged container' por seguridad. En la pestaña de opciones (Features), activa las casillas 'nesting' y 'keyctl' para que Docker funcione perfectamente dentro del contenedor LXC."
  },
  {
    id: "step-9",
    phase: "servicios",
    phaseTitle: "Fase 4: El Motor de Aplicaciones (Docker)",
    title: "9. Desplegar tu Primera Aplicación con Docker Compose",
    description: "Docker Compose es un archivo de texto simple (.yml) que define los servicios que quieres arrancar. Es la forma estándar y limpia de gestionar tus aplicaciones self-hosted.",
    details: [
      "Crea una carpeta ordenada para tu proyecto en el servidor (ej: ~/homelab/pihole).",
      "Crea un archivo llamado `docker-compose.yml` usando el editor de texto `nano`.",
      "Copia la configuración del servicio, guarda el archivo (Ctrl+O -> Enter) y sal (Ctrl+X).",
      "Levanta el contenedor con el comando `docker compose up -d`. La bandera `-d` significa que correrá en segundo plano."
    ],
    codeBlock: "# Crear directorio del proyecto\nmkdir -p ~/homelab/pihole && cd ~/homelab/pihole\n\n# Escribir el archivo compose usando nano\nnano docker-compose.yml\n\n# Comando mágico para descargar la imagen y levantar el servicio en segundo plano:\ndocker compose up -d\n\n# Ver el estado de tus contenedores locales:\ndocker compose ps",
    codeLanguage: "bash",
    proTip: "Siempre mantén una estructura de carpetas limpia en tu servidor. Crea un directorio principal llamado 'homelab' y una subcarpeta por cada aplicación (homelab/jellyfin, homelab/pihole, homelab/nextcloud). De esta manera, tus respaldos y migraciones futuras serán infinitamente más fáciles."
  }
];

export const APP_TEMPLATES: AppTemplate[] = [
  {
    id: "pihole",
    name: "Pi-hole",
    tagline: "El escudo anti-anuncios para toda tu red local",
    description: "Un sumidero de DNS que intercepta y bloquea solicitudes de publicidad, rastreadores y dominios maliciosos para todos los dispositivos conectados a tu red local (smartphones, Smart TV, laptops) sin necesidad de instalar extensiones o software cliente.",
    category: "network",
    ramUsageMb: 120,
    cpuUsagePct: 2,
    diskUsageGb: 1,
    defaultPort: "80",
    features: [
      "Bloqueo de publicidad a nivel DNS (toda la red protegida)",
      "Reduce el consumo de ancho de banda al no descargar anuncios",
      "Panel de estadísticas web interactivo en tiempo real",
      "Permite configurar DNS locales personalizados (ej: homelab.lan)"
    ],
    dockerCompose: `version: "3"

services:
  pihole:
    container_name: pihole
    image: pihole/pihole:latest
    ports:
      - "53:53/tcp"
      - "53:53/udp"
      - "80:80/tcp"
    environment:
      TZ: 'America/New_York'
      WEBPASSWORD: 'mi_clave_secreta_admin'
    volumes:
      - './etc-pihole:/etc/pihole'
      - './etc-dnsmasq.d:/etc/dnsmasq.d'
    restart: unless-stopped`,
    dockerComposeInstructions: "Crea tu archivo docker-compose.yml, cambia 'WEBPASSWORD' por tu clave deseada y ejecútalo. Luego configura la IP de tu Home Lab como DNS principal en tu Router doméstico.",
  },
  {
    id: "jellyfin",
    name: "Jellyfin",
    tagline: "Tu servidor multimedia personal y libre",
    description: "El reemplazo definitivo y 100% de código abierto para Plex. Te permite catalogar y transmitir toda tu biblioteca personal de películas, música y series directamente a cualquier pantalla de tu casa (Apple TV, Android TV, FireStick, Web, Celulares) de forma gratuita y sin suscripciones premium artificiales.",
    category: "media",
    ramUsageMb: 500,
    cpuUsagePct: 15,
    diskUsageGb: 10,
    defaultPort: "8096",
    features: [
      "Completamente gratuito y libre de rastreo o muros de pago",
      "Indexación automática de metadatos, carátulas y subtítulos",
      "Múltiples perfiles de usuario independientes (ideal para la familia)",
      "Soporta transcodificación por hardware integrada (con Intel QuickSync en HP EliteDesk)"
    ],
    dockerCompose: `version: "3"

services:
  jellyfin:
    image: jellyfin/jellyfin:latest
    container_name: jellyfin
    user: 1000:1000
    network_mode: host
    volumes:
      - ./config:/config
      - ./cache:/cache
      - /tu/ruta/de/peliculas:/media/movies
      - /tu/ruta/de/series:/media/shows
    restart: 'unless-stopped'`,
    dockerComposeInstructions: "Asegúrate de cambiar '/tu/ruta/de/...' por las rutas de tus carpetas locales que contienen tus archivos de video.",
  },
  {
    id: "homeassistant",
    name: "Home Assistant",
    tagline: "El cerebro inteligente y local de tu hogar",
    description: "La plataforma de domótica líder del mundo. Te permite unificar y automatizar dispositivos inteligentes de miles de marcas diferentes (luces Philips Hue, enchufes Sonoff, sensores Xiaomi, bocinas Alexa) de manera 100% local, protegiendo tu privacidad e impidiendo que tu casa deje de funcionar si se corta el internet público.",
    category: "automation",
    ramUsageMb: 400,
    cpuUsagePct: 6,
    diskUsageGb: 4,
    defaultPort: "8123",
    features: [
      "Independiente de la nube (funciona 100% de forma local y privada)",
      "Motor de automatizaciones extremadamente potente e intuitivo",
      "Dashboards visuales totalmente personalizables para tablets y móviles",
      "Integración nativa con Zigbee y Z-Wave mediante adaptadores USB"
    ],
    dockerCompose: `version: "3"

services:
  homeassistant:
    container_name: homeassistant
    image: "ghcr.io/home-assistant/home-assistant:stable"
    volumes:
      - ./config:/config
      - /etc/localtime:/etc/localtime:ro
    network_mode: host
    restart: unless-stopped`,
    dockerComposeInstructions: "Usa 'network_mode: host' para que Home Assistant pueda descubrir automáticamente los dispositivos inteligentes en tu red Wi-Fi/LAN.",
  },
  {
    id: "nextcloud",
    name: "Nextcloud",
    tagline: "Tu propia nube de almacenamiento de archivos",
    description: "Una alternativa soberana y autoalojada a Google Drive, Dropbox y iCloud. Además de sincronizar y respaldar tus archivos y fotos desde tus dispositivos móviles de forma automática, incluye suites colaborativas de oficina, chat integrado, calendarios compartidos y gestión de contactos.",
    category: "storage",
    ramUsageMb: 450,
    cpuUsagePct: 8,
    diskUsageGb: 8,
    defaultPort: "8080",
    features: [
      "Sincronización segura de archivos entre laptops, móviles y web",
      "Carga automática de fotos desde el celular (libera espacio de Google Fotos)",
      "Integración de editores de documentos colaborativos en tiempo real",
      "Control de usuarios con permisos finos de compartición"
    ],
    dockerCompose: `version: "3"

services:
  db:
    image: mariadb:10.6
    container_name: nextcloud-db
    command: --transaction-isolation=READ-COMMITTED --binlog-format=ROW
    restart: always
    volumes:
      - ./db:/var/lib/mysql
    environment:
      - MYSQL_ROOT_PASSWORD=clavesecreta
      - MYSQL_PASSWORD=clavedbnextcloud
      - MYSQL_DATABASE=nextcloud
      - MYSQL_USER=nextcloud

  app:
    image: nextcloud:latest
    container_name: nextcloud-app
    ports:
      - 8080:80
    links:
      - db
    volumes:
      - ./nextcloud:/var/www/html
    environment:
      - MYSQL_PASSWORD=clavedbnextcloud
      - MYSQL_DATABASE=nextcloud
      - MYSQL_USER=nextcloud
      - MYSQL_HOST=db
    restart: always`,
    dockerComposeInstructions: "Levanta este stack de Base de Datos + Aplicación. El puerto de acceso inicial será el http://IP_DE_TU_SERVER:8080.",
  },
  {
    id: "nginxproxymanager",
    name: "Nginx Proxy Manager",
    tagline: "El enrutador y administrador de dominios local con SSL",
    description: "Un proxy inverso súper intuitivo con interfaz gráfica web. Te permite crear subdominios amigables para tus servicios locales (por ejemplo, pihole.mihogar.lan o jellyfin.mihogar.lan) y generar automáticamente certificados de seguridad encriptados SSL de Let's Encrypt para tus accesos.",
    category: "utility",
    ramUsageMb: 180,
    cpuUsagePct: 3,
    diskUsageGb: 2,
    defaultPort: "81",
    features: [
      "Interfaz de administración web limpia y fácil de usar",
      "Generación y renovación automática de certificados SSL gratuitos",
      "Soporte para redireccionamientos, flujos proxy y hosts personalizados",
      "Protección básica de accesos con autenticación HTTP o listas de IPs permitidas"
    ],
    dockerCompose: `version: '3'

services:
  app:
    image: 'jc21/nginx-proxy-manager:latest'
    restart: unless-stopped
    ports:
      - '80:80'
      - '81:81'
      - '443:443'
    volumes:
      - ./data:/data
      - ./letsencrypt:/etc/letsencrypt`,
    dockerComposeInstructions: "Asegúrate de que los puertos 80 y 443 estén libres en tu contenedor. Accede al administrador en el puerto :81. El usuario inicial es admin@example.com y la clave changeme.",
  }
];
