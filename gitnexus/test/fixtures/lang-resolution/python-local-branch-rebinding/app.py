from a import A, make_a
from b import B, make_b


def constructor_arms(c):
    l = A()
    if c:
        l = B()
        l.save()
    else:
        l.before()


def factory_join(c):
    l = make_a()
    if c:
        l = make_b()
    l.before()


def single_arm_stays(c):
    l = A()
    if c:
        l = B()
        l.save()


def loop_body(items):
    l = A()
    for item in items:
        l = B()
    l.before()


def both_arms_settle(c):
    l = A()
    if c:
        l = B()
    else:
        l = B()
    l.before()


def no_earlier_value(c):
    if c:
        fresh = B()
    fresh.before()
