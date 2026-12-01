"""Icepak model of a gate-driver section (driver IC + gate resistors + isolated DC/DC on an 80 x 50 mm board).

Builds the model described in thermal/README.md, solves it and prints the monitor temperatures.
Requires Ansys Electronics Desktop with Icepak and PyAEDT:  pip install pyaedt   (or ansys-aedt-core)

NOT RUN in the course repository environment (no Ansys licence). Method names differ between PyAEDT releases;
each call below tries the current name first and the older one second. If both fail, the error message names the
step: do that step by hand in the GUI (same numbers) and re-run the rest.
"""
# ----------------------------------------------------------------------------- inputs (case A of the README)
AEDT_VERSION = "2024.2"          # your installed AEDT version
AMBIENT_C = 25.0
P_DRIVER_W = 0.14                # driver IC: gate-power share + quiescent (app, Thermal tab)
P_RON_W = 0.013                  # external R_G,on
P_ROFF_W = 0.008                 # external R_G,off
P_DCDC_W = 0.10                  # isolated DC/DC module loss
BOARD = (80.0, 50.0, 1.6)        # mm
K_PCB = (8.8, 8.8, 0.31)         # W/mK, 2 x 35 um Cu at 50 % fill (README section 2)
GRAVITY = "-Z"                   # horizontal board; use "-Y" for a vertical board
NON_GRAPHICAL = False

# ----------------------------------------------------------------------------- PyAEDT import (new or old package)
try:
    from ansys.aedt.core import Icepak          # PyAEDT >= 0.9
except ImportError:
    from pyaedt import Icepak                   # older PyAEDT


def first(obj, names, *args, **kw):
    """Call the first method in `names` that exists on obj (PyAEDT renamed several methods)."""
    for n in names:
        f = getattr(obj, n, None)
        if f is not None:
            return f(*args, **kw)
    raise AttributeError(f"none of {names} exist in this PyAEDT version - do this step in the GUI")


ipk = Icepak(project="GateDriveThermal", design="DriverBoard", solution_type="SteadyState",
             version=AEDT_VERSION, non_graphical=NON_GRAPHICAL, new_desktop=True)
ipk.modeler.model_units = "mm"

# ----------------------------------------------------------------------------- materials
pcb_mat = ipk.materials.add_material("PCB_2L_eff")
pcb_mat.thermal_conductivity = list(K_PCB)      # anisotropic list -> orthotropic material
pcb_mat.mass_density = 1900
pcb_mat.specific_heat = 1100

# ----------------------------------------------------------------------------- geometry (mm)
L, Wd, T = BOARD
ipk.modeler.create_box([0, 0, 0], [L, Wd, T], name="PCB", material="PCB_2L_eff")
parts = {   # name: (origin, size, power)
    "U1_driver": ([30.0, 21.0, T], [10.3, 7.5, 2.65], P_DRIVER_W),
    "R_on":      ([44.0, 23.0, T], [2.0, 1.25, 0.5], P_RON_W),
    "R_off":     ([44.0, 26.0, T], [2.0, 1.25, 0.5], P_ROFF_W),
    "PS1_dcdc":  ([10.0, 20.0, T], [11.5, 6.0, 10.0], P_DCDC_W),
}
for name, (org, size, _) in parts.items():
    ipk.modeler.create_box(org, size, name=name, material="Ceramic_material")

# power: newer API assign_solid_block, older create_source_block
for name, (_, _, p) in parts.items():
    try:
        first(ipk, ["assign_solid_block"], name, power_assignment=f"{p}W")
    except (AttributeError, TypeError):
        first(ipk, ["create_source_block"], name, f"{p}W", assign_material=False)

# ----------------------------------------------------------------------------- air region, openings, gravity
region = ipk.modeler.create_air_region(x_pos=50, y_pos=50, z_pos=300, x_neg=50, y_neg=50, z_neg=50)
first(ipk, ["assign_openings", "assign_opening"], region.faces)
GDIR = {"+X": 0, "+Y": 1, "+Z": 2, "-X": 3, "-Y": 4, "-Z": 5}[GRAVITY]   # check the index order in your version's docstring
try:
    ipk.apply_icepak_settings(ambienttemp=AMBIENT_C, gravityDir=GDIR)
except TypeError:
    ipk.apply_icepak_settings(ambient_temperature=AMBIENT_C, gravity_dir=GDIR)

# ----------------------------------------------------------------------------- mesh
try:
    ipk.mesh.global_mesh_region.manual_settings = False
    ipk.mesh.global_mesh_region.settings["MeshRegionResolution"] = 3
    ipk.mesh.global_mesh_region.update()
except Exception as e:                                           # noqa: BLE001
    print("global mesh level: set 'Mesh level 3' in the GUI -", e)
try:
    mr = ipk.mesh.assign_mesh_region(["U1_driver", "R_on", "R_off"], level=4, name="DriverZone")
except Exception as e:                                           # noqa: BLE001
    print("mesh region: add one around U1_driver/R_on/R_off by hand -", e)

# ----------------------------------------------------------------------------- monitors and setup
for name in ("U1_driver", "R_on", "R_off", "PS1_dcdc"):
    try:
        ipk.monitor.assign_point_monitor_in_object(name, monitor_quantity="Temperature", monitor_name="T_" + name)
    except Exception as e:                                       # noqa: BLE001
        print("monitor", name, "-", e)

setup = ipk.create_setup("SteadyNC")
setup.props["Flow Regime"] = "Laminar"
setup.props["Include Gravity"] = True
setup.props["Convergence Criteria - Max Iterations"] = 300
setup.props["Convergence Criteria - Energy"] = 1e-7
setup.props["Convergence Criteria - Flow"] = 1e-3
try:
    setup.props["Radiation Model"] = "Discrete Ordinates Model"
except Exception:                                                # noqa: BLE001
    pass
setup.update()

# ----------------------------------------------------------------------------- solve and report
ipk.analyze(setup="SteadyNC")
ipk.post.create_fieldplot_surface(["PCB"] + list(parts), "Temperature", plot_name="T_surface")
try:
    for m in ipk.monitor.all_monitors:
        print(m, ipk.monitor.get_monitor_object(m).value())
except Exception as e:                                           # noqa: BLE001
    print("read the monitor values in Results -> Monitor report -", e)
print("2-D reference (README section 1, case A): driver about +5 K, R_G about +3 K above ambient")
ipk.save_project()
